from typing import Generator, Optional, Union
from datetime import datetime, timedelta
import uuid

from fastapi import Depends, HTTPException, status, Request
from fastapi.security import OAuth2PasswordBearer, HTTPBearer, HTTPAuthorizationCredentials
from pydantic import ValidationError
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app import crud, models, schemas
from app.core import security
from app.core.config import settings
from app.db.session import get_db

oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl=f"{settings.API_V1_STR}/auth/login"
)

bearer_scheme = HTTPBearer()


class RateLimiter:
    """Simple rate limiter for login attempts."""
    def __init__(self):
        self.attempts = {}
    
    def is_blocked(self, identifier: str) -> bool:
        """Check if identifier is blocked due to too many attempts."""
        if identifier not in self.attempts:
            return False
        
        attempts, last_attempt = self.attempts[identifier]
        if attempts >= settings.MAX_LOGIN_ATTEMPTS:
            if datetime.utcnow() - last_attempt < timedelta(minutes=settings.LOCKOUT_DURATION_MINUTES):
                return True
            else:
                # Reset attempts after lockout period
                del self.attempts[identifier]
        return False
    
    def record_attempt(self, identifier: str) -> None:
        """Record a failed login attempt."""
        now = datetime.utcnow()
        if identifier in self.attempts:
            attempts, _ = self.attempts[identifier]
            self.attempts[identifier] = (attempts + 1, now)
        else:
            self.attempts[identifier] = (1, now)
    
    def reset_attempts(self, identifier: str) -> None:
        """Reset attempts for successful login."""
        if identifier in self.attempts:
            del self.attempts[identifier]


rate_limiter = RateLimiter()


async def get_current_user(
    db: AsyncSession = Depends(get_db), 
    token: str = Depends(oauth2_scheme)
) -> models.User:
    """Get current user from JWT token."""
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    # Verify and decode token
    payload = security.verify_token(token, "access")
    if not payload:
        raise credentials_exception
    
    user_id = payload.get("sub")
    if user_id is None:
        raise credentials_exception
    
    try:
        user_uuid = uuid.UUID(user_id)
    except ValueError:
        raise credentials_exception
    
    user = await crud.user.get(db, id=user_uuid)
    if user is None:
        raise credentials_exception
    
    return user


async def get_current_active_user(
    current_user: models.User = Depends(get_current_user),
) -> models.User:
    """Get current active user."""
    if not current_user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, 
            detail="Inactive user"
        )
    return current_user


async def get_current_active_superuser(
    current_user: models.User = Depends(get_current_user),
) -> models.User:
    """Get current active superuser."""
    if not current_user.is_superuser:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="The user doesn't have enough privileges",
        )
    return current_user


async def get_current_user_or_none(
    db: AsyncSession = Depends(get_db),
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(bearer_scheme)
) -> Optional[models.User]:
    """Get current user or None if not authenticated."""
    if not credentials:
        return None
    
    payload = security.verify_token(credentials.credentials, "access")
    if not payload:
        return None
    
    user_id = payload.get("sub")
    if not user_id:
        return None
    
    try:
        user_uuid = uuid.UUID(user_id)
        user = await crud.user.get(db, id=user_uuid)
        return user if user and user.is_active else None
    except (ValueError, Exception):
        return None


async def check_property_access(
    property_id: uuid.UUID,
    current_user: models.User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
) -> models.Property:
    """Check if user has access to property (owner or manager)."""
    property_obj = await crud.property.get(db, id=property_id)
    if not property_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Property not found"
        )
    
    # Superuser has access to all properties
    if current_user.is_superuser:
        return property_obj
    
    # Check if user is owner
    if property_obj.owner_id == current_user.id:
        return property_obj
    
    # Check if user is a manager
    stmt = select(models.property_managers).where(
        models.property_managers.c.user_id == current_user.id,
        models.property_managers.c.property_id == property_id
    )
    result = await db.execute(stmt)
    if result.first():
        return property_obj
    
    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="Not enough permissions to access this property"
    )


def check_rate_limit(request: Request) -> None:
    """Check rate limit for login attempts."""
    client_ip = request.client.host
    if rate_limiter.is_blocked(client_ip):
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=f"Too many login attempts. Try again in {settings.LOCKOUT_DURATION_MINUTES} minutes."
        )