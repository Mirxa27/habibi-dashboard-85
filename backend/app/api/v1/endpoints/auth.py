from datetime import datetime, timedelta
from typing import Any, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Request, Response
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.ext.asyncio import AsyncSession
from app import crud, models, schemas
from app.api import deps
from app.core import security
from app.core.config import settings
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    generate_verification_token,
    generate_reset_token,
    generate_2fa_secret,
    generate_2fa_uri,
    verify_2fa_token,
    record_login_attempt,
    check_account_lockout
)
from app.db.session import get_async_session
import pyotp
import qrcode
import io
import base64

router = APIRouter()

@router.post("/login", response_model=schemas.LoginResponse)
async def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: AsyncSession = Depends(get_async_session),
    request: Request = None
) -> Any:
    """
    OAuth2 compatible token login, get an access token for future requests
    """
    # Get IP address for audit logging
    ip_address = request.client.host if request else None
    
    # Check if user exists
    user = await crud.user.get_by_email(db, email=form_data.username)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
    
    # Check account lockout
    if await check_account_lockout(db, str(user.id)):
        raise HTTPException(
            status_code=status.HTTP_423_LOCKED,
            detail="Account is locked due to too many failed login attempts. Please try again later."
        )
    
    # Authenticate user
    user = await crud.user.authenticate(
        db, email=form_data.username, password=form_data.password
    )
    if not user:
        # Record failed login attempt
        await record_login_attempt(db, str(user.id) if user else None, False, ip_address)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
    
    # Check if user is active
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Inactive user"
        )
    
    # Check if email is verified
    if not user.is_verified and not user.is_superuser:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Please verify your email address"
        )
    
    # Record successful login
    await record_login_attempt(db, str(user.id), True, ip_address)
    await crud.user.update_last_login(db, user=user)
    
    # Create tokens
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        user.id, 
        expires_delta=access_token_expires,
        additional_claims={
            "email": user.email,
            "is_superuser": user.is_superuser
        }
    )
    
    refresh_token = None
    if form_data.client_id == "remember_me":  # Use client_id as remember_me flag
        refresh_token = create_refresh_token(user.id)
    
    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "user": user
    }

@router.post("/refresh", response_model=schemas.Token)
async def refresh_token(
    refresh_token: str,
    db: AsyncSession = Depends(get_async_session)
) -> Any:
    """
    Refresh access token using refresh token
    """
    payload = decode_token(refresh_token)
    if not payload or payload.get("type") != "refresh":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token"
        )
    
    user_id = payload.get("sub")
    user = await crud.user.get(db, id=user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Inactive user"
        )
    
    # Create new access token
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        user.id,
        expires_delta=access_token_expires,
        additional_claims={
            "email": user.email,
            "is_superuser": user.is_superuser
        }
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer"
    }

@router.post("/register", response_model=schemas.User)
async def register(
    *,
    db: AsyncSession = Depends(get_async_session),
    user_in: schemas.UserCreate
) -> Any:
    """
    Register new user
    """
    # Check if user exists
    user = await crud.user.get_by_email(db, email=user_in.email)
    if user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A user with this email already exists"
        )
    
    # Create user with verification token
    user_data = user_in.dict()
    user_data["verification_token"] = generate_verification_token()
    user_data["is_verified"] = False
    
    user = await crud.user.create(db, obj_in=schemas.UserCreate(**user_data))
    
    # TODO: Send verification email
    # await send_verification_email(user.email, user.verification_token)
    
    return user

@router.post("/verify-email")
async def verify_email(
    *,
    db: AsyncSession = Depends(get_async_session),
    token: str
) -> Any:
    """
    Verify email address
    """
    from sqlalchemy import select
    
    # Find user by verification token
    result = await db.execute(
        select(models.User).where(models.User.verification_token == token)
    )
    user = result.scalar_one_or_none()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid verification token"
        )
    
    # Verify user
    await crud.user.verify_user(db, user=user)
    
    return {"message": "Email verified successfully"}

@router.post("/forgot-password")
async def forgot_password(
    *,
    db: AsyncSession = Depends(get_async_session),
    email: str
) -> Any:
    """
    Request password reset
    """
    user = await crud.user.get_by_email(db, email=email)
    if not user:
        # Don't reveal if user exists
        return {"message": "If the email exists, a reset link has been sent"}
    
    # Generate reset token
    reset_token = generate_reset_token()
    reset_expires = datetime.utcnow() + timedelta(hours=1)
    
    # Update user with reset token
    await crud.user.update(
        db,
        db_obj=user,
        obj_in={
            "reset_token": reset_token,
            "reset_token_expires": reset_expires
        }
    )
    
    # TODO: Send reset email
    # await send_reset_email(user.email, reset_token)
    
    return {"message": "If the email exists, a reset link has been sent"}

@router.post("/reset-password")
async def reset_password(
    *,
    db: AsyncSession = Depends(get_async_session),
    reset_data: schemas.PasswordReset
) -> Any:
    """
    Reset password using token
    """
    from sqlalchemy import select
    
    # Find user by reset token
    result = await db.execute(
        select(models.User).where(
            models.User.reset_token == reset_data.token
        )
    )
    user = result.scalar_one_or_none()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid reset token"
        )
    
    # Check if token is expired
    if user.reset_token_expires < datetime.utcnow():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Reset token has expired"
        )
    
    # Update password and clear reset token
    await crud.user.update(
        db,
        db_obj=user,
        obj_in={
            "password": reset_data.password,
            "reset_token": None,
            "reset_token_expires": None
        }
    )
    
    return {"message": "Password reset successfully"}

@router.post("/change-password")
async def change_password(
    *,
    db: AsyncSession = Depends(get_async_session),
    current_password: str,
    new_password: str,
    current_user: models.User = Depends(deps.get_current_active_user)
) -> Any:
    """
    Change current user password
    """
    # Verify current password
    if not security.verify_password(current_password, current_user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Incorrect password"
        )
    
    # Update password
    await crud.user.update(
        db,
        db_obj=current_user,
        obj_in={"password": new_password}
    )
    
    return {"message": "Password changed successfully"}

@router.post("/setup-2fa", response_model=schemas.TwoFactorSetup)
async def setup_2fa(
    *,
    db: AsyncSession = Depends(get_async_session),
    current_user: models.User = Depends(deps.get_current_active_user)
) -> Any:
    """
    Setup two-factor authentication
    """
    if current_user.two_factor_enabled:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Two-factor authentication is already enabled"
        )
    
    # Generate secret
    secret = generate_2fa_secret()
    
    # Generate QR code
    uri = generate_2fa_uri(current_user.email, secret)
    qr = qrcode.QRCode(version=1, box_size=10, border=5)
    qr.add_data(uri)
    qr.make(fit=True)
    
    img = qr.make_image(fill_color="black", back_color="white")
    buf = io.BytesIO()
    img.save(buf, format='PNG')
    qr_code = base64.b64encode(buf.getvalue()).decode()
    
    # Store secret (not enabled yet)
    await crud.user.update(
        db,
        db_obj=current_user,
        obj_in={"two_factor_secret": secret}
    )
    
    return {
        "secret": secret,
        "qr_code": f"data:image/png;base64,{qr_code}"
    }

@router.post("/enable-2fa")
async def enable_2fa(
    *,
    db: AsyncSession = Depends(get_async_session),
    token: str,
    current_user: models.User = Depends(deps.get_current_active_user)
) -> Any:
    """
    Enable two-factor authentication
    """
    if current_user.two_factor_enabled:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Two-factor authentication is already enabled"
        )
    
    if not current_user.two_factor_secret:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please setup 2FA first"
        )
    
    # Verify token
    if not verify_2fa_token(current_user.two_factor_secret, token):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid verification code"
        )
    
    # Enable 2FA
    await crud.user.update(
        db,
        db_obj=current_user,
        obj_in={"two_factor_enabled": True}
    )
    
    return {"message": "Two-factor authentication enabled successfully"}

@router.post("/disable-2fa")
async def disable_2fa(
    *,
    db: AsyncSession = Depends(get_async_session),
    password: str,
    current_user: models.User = Depends(deps.get_current_active_user)
) -> Any:
    """
    Disable two-factor authentication
    """
    if not current_user.two_factor_enabled:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Two-factor authentication is not enabled"
        )
    
    # Verify password
    if not security.verify_password(password, current_user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Incorrect password"
        )
    
    # Disable 2FA
    await crud.user.update(
        db,
        db_obj=current_user,
        obj_in={
            "two_factor_enabled": False,
            "two_factor_secret": None
        }
    )
    
    return {"message": "Two-factor authentication disabled successfully"}

@router.post("/logout")
async def logout(
    response: Response,
    current_user: models.User = Depends(deps.get_current_active_user)
) -> Any:
    """
    Logout current user
    """
    # In a real application, you might want to blacklist the token
    # or remove it from a token store
    
    # Clear cookies if using them
    response.delete_cookie("access_token")
    response.delete_cookie("refresh_token")
    
    return {"message": "Logged out successfully"}