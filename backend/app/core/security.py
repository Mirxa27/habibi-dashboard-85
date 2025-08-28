from datetime import datetime, timedelta
from typing import Any, Union, Optional
from jose import jwt, JWTError
from passlib.context import CryptContext
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
import secrets
import pyotp
from app.core.config import settings

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# JWT settings
ALGORITHM = "HS256"

def create_access_token(
    subject: Union[str, Any], 
    expires_delta: timedelta = None,
    additional_claims: dict = None
) -> str:
    """Create JWT access token"""
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(
            minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
        )
    
    to_encode = {
        "exp": expire,
        "sub": str(subject),
        "type": "access"
    }
    
    if additional_claims:
        to_encode.update(additional_claims)
    
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def create_refresh_token(
    subject: Union[str, Any],
    expires_delta: timedelta = None
) -> str:
    """Create JWT refresh token"""
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(
            days=settings.REFRESH_TOKEN_EXPIRE_DAYS
        )
    
    to_encode = {
        "exp": expire,
        "sub": str(subject),
        "type": "refresh"
    }
    
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify password against hash"""
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    """Hash password"""
    return pwd_context.hash(password)

def decode_token(token: str) -> dict:
    """Decode JWT token"""
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except JWTError:
        return None

def generate_verification_token() -> str:
    """Generate email verification token"""
    return secrets.token_urlsafe(32)

def generate_reset_token() -> str:
    """Generate password reset token"""
    return secrets.token_urlsafe(32)

def generate_2fa_secret() -> str:
    """Generate 2FA secret"""
    return pyotp.random_base32()

def generate_2fa_uri(email: str, secret: str) -> str:
    """Generate 2FA URI for QR code"""
    return pyotp.totp.TOTP(secret).provisioning_uri(
        name=email,
        issuer_name=settings.PROJECT_NAME
    )

def verify_2fa_token(secret: str, token: str) -> bool:
    """Verify 2FA token"""
    totp = pyotp.TOTP(secret)
    return totp.verify(token, valid_window=1)

class PasswordValidator:
    """Password strength validator"""
    
    @staticmethod
    def validate(password: str) -> tuple[bool, str]:
        """Validate password strength"""
        if len(password) < 8:
            return False, "Password must be at least 8 characters long"
        
        if not any(char.isdigit() for char in password):
            return False, "Password must contain at least one digit"
        
        if not any(char.isupper() for char in password):
            return False, "Password must contain at least one uppercase letter"
        
        if not any(char.islower() for char in password):
            return False, "Password must contain at least one lowercase letter"
        
        if not any(char in "!@#$%^&*()_+-=[]{}|;:,.<>?" for char in password):
            return False, "Password must contain at least one special character"
        
        return True, "Password is strong"

class RateLimiter:
    """Rate limiter for API endpoints"""
    
    def __init__(self):
        self.attempts = {}
        self.window = 60  # 1 minute window
        self.max_attempts = 100  # max attempts per window
    
    def is_allowed(self, identifier: str) -> bool:
        """Check if request is allowed"""
        now = datetime.utcnow()
        
        # Clean old attempts
        self.attempts = {
            k: v for k, v in self.attempts.items()
            if (now - v['first_attempt']).seconds < self.window
        }
        
        if identifier not in self.attempts:
            self.attempts[identifier] = {
                'count': 1,
                'first_attempt': now
            }
            return True
        
        attempt = self.attempts[identifier]
        if (now - attempt['first_attempt']).seconds >= self.window:
            # Reset window
            self.attempts[identifier] = {
                'count': 1,
                'first_attempt': now
            }
            return True
        
        if attempt['count'] >= self.max_attempts:
            return False
        
        attempt['count'] += 1
        return True

# Global rate limiter instance
rate_limiter = RateLimiter()

async def check_account_lockout(db: AsyncSession, user_id: str) -> bool:
    """Check if account is locked out"""
    from app.models import User
    
    result = await db.execute(
        select(User).where(User.id == user_id)
    )
    user = result.scalar_one_or_none()
    
    if not user:
        return False
    
    if user.locked_until and user.locked_until > datetime.utcnow():
        return True
    
    return False

async def record_login_attempt(
    db: AsyncSession, 
    user_id: str, 
    success: bool,
    ip_address: str = None
) -> None:
    """Record login attempt"""
    from app.models import User, AuditLog
    
    result = await db.execute(
        select(User).where(User.id == user_id)
    )
    user = result.scalar_one_or_none()
    
    if not user:
        return
    
    if success:
        user.login_attempts = 0
        user.last_login = datetime.utcnow()
        user.locked_until = None
        
        # Log successful login
        audit_log = AuditLog(
            user_id=user_id,
            action="login_success",
            ip_address=ip_address,
            metadata={"timestamp": datetime.utcnow().isoformat()}
        )
        db.add(audit_log)
    else:
        user.login_attempts += 1
        
        # Lock account after 5 failed attempts
        if user.login_attempts >= 5:
            user.locked_until = datetime.utcnow() + timedelta(minutes=30)
            
            # Log account lockout
            audit_log = AuditLog(
                user_id=user_id,
                action="account_locked",
                ip_address=ip_address,
                metadata={
                    "attempts": user.login_attempts,
                    "locked_until": user.locked_until.isoformat()
                }
            )
            db.add(audit_log)
        else:
            # Log failed login
            audit_log = AuditLog(
                user_id=user_id,
                action="login_failed",
                ip_address=ip_address,
                metadata={"attempts": user.login_attempts}
            )
            db.add(audit_log)
    
    await db.commit()

def generate_api_key() -> str:
    """Generate API key for external integrations"""
    return secrets.token_urlsafe(32)

def hash_api_key(api_key: str) -> str:
    """Hash API key for storage"""
    return pwd_context.hash(api_key)

def verify_api_key(plain_key: str, hashed_key: str) -> bool:
    """Verify API key"""
    return pwd_context.verify(plain_key, hashed_key)