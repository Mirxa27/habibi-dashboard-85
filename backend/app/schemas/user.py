from typing import Optional, List, Dict, Any
from datetime import datetime
from pydantic import BaseModel, EmailStr, Field, validator
import re


# Shared properties
class UserBase(BaseModel):
    email: Optional[EmailStr] = None
    is_active: Optional[bool] = True
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    phone_number: Optional[str] = None
    profile_picture: Optional[str] = None
    preferences: Optional[Dict[str, Any]] = {}
    metadata: Optional[Dict[str, Any]] = {}


# Properties to receive via API on creation
class UserCreate(UserBase):
    email: EmailStr
    password: str = Field(..., min_length=8)
    role: Optional[str] = "tenant"
    
    @validator('password')
    def validate_password(cls, v):
        if len(v) < 8:
            raise ValueError('Password must be at least 8 characters long')
        if not re.search(r'\d', v):
            raise ValueError('Password must contain at least one digit')
        if not re.search(r'[A-Z]', v):
            raise ValueError('Password must contain at least one uppercase letter')
        if not re.search(r'[a-z]', v):
            raise ValueError('Password must contain at least one lowercase letter')
        if not re.search(r'[!@#$%^&*()_+\-=\[\]{};:,.<>?]', v):
            raise ValueError('Password must contain at least one special character')
        return v


# Properties to receive via API on update
class UserUpdate(UserBase):
    password: Optional[str] = Field(None, min_length=8)
    
    @validator('password')
    def validate_password(cls, v):
        if v is None:
            return v
        if len(v) < 8:
            raise ValueError('Password must be at least 8 characters long')
        if not re.search(r'\d', v):
            raise ValueError('Password must contain at least one digit')
        if not re.search(r'[A-Z]', v):
            raise ValueError('Password must contain at least one uppercase letter')
        if not re.search(r'[a-z]', v):
            raise ValueError('Password must contain at least one lowercase letter')
        if not re.search(r'[!@#$%^&*()_+\-=\[\]{};:,.<>?]', v):
            raise ValueError('Password must contain at least one special character')
        return v


# Properties shared by models stored in DB
class UserInDBBase(UserBase):
    id: str
    email: EmailStr
    is_superuser: bool = False
    is_verified: bool = False
    last_login: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime
    
    class Config:
        orm_mode = True


# Properties to return to client
class User(UserInDBBase):
    full_name: Optional[str] = None
    roles: Optional[List['RoleBase']] = []
    
    @property
    def full_name(self) -> str:
        if self.first_name and self.last_name:
            return f"{self.first_name} {self.last_name}"
        return self.first_name or self.last_name or self.email


# Properties stored in DB
class UserInDB(UserInDBBase):
    hashed_password: str


# Role schemas
class RoleBase(BaseModel):
    name: str
    description: Optional[str] = None


class RoleCreate(RoleBase):
    pass


class RoleUpdate(RoleBase):
    name: Optional[str] = None


class Role(RoleBase):
    id: str
    is_system: bool = False
    created_at: datetime
    permissions: Optional[List['PermissionBase']] = []
    
    class Config:
        orm_mode = True


# Permission schemas
class PermissionBase(BaseModel):
    resource: str
    action: str
    description: Optional[str] = None


class PermissionCreate(PermissionBase):
    pass


class Permission(PermissionBase):
    id: str
    created_at: datetime
    
    class Config:
        orm_mode = True


# Authentication schemas
class Token(BaseModel):
    access_token: str
    refresh_token: Optional[str] = None
    token_type: str = "bearer"


class TokenPayload(BaseModel):
    sub: Optional[str] = None
    exp: Optional[datetime] = None
    type: Optional[str] = None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str
    remember_me: Optional[bool] = False


class LoginResponse(BaseModel):
    access_token: str
    refresh_token: Optional[str] = None
    token_type: str = "bearer"
    user: User


class PasswordReset(BaseModel):
    token: str
    password: str = Field(..., min_length=8)
    
    @validator('password')
    def validate_password(cls, v):
        if len(v) < 8:
            raise ValueError('Password must be at least 8 characters long')
        if not re.search(r'\d', v):
            raise ValueError('Password must contain at least one digit')
        if not re.search(r'[A-Z]', v):
            raise ValueError('Password must contain at least one uppercase letter')
        if not re.search(r'[a-z]', v):
            raise ValueError('Password must contain at least one lowercase letter')
        if not re.search(r'[!@#$%^&*()_+\-=\[\]{};:,.<>?]', v):
            raise ValueError('Password must contain at least one special character')
        return v


class PasswordResetRequest(BaseModel):
    email: EmailStr


class EmailVerification(BaseModel):
    token: str


class TwoFactorSetup(BaseModel):
    secret: str
    qr_code: str


class TwoFactorVerification(BaseModel):
    token: str


# User statistics
class UserStats(BaseModel):
    total_properties: int = 0
    total_bookings: int = 0
    total_investments: int = 0
    total_revenue: float = 0
    active_bookings: int = 0
    pending_maintenance: int = 0
    unread_notifications: int = 0


# Update circular import
User.update_forward_refs()
Role.update_forward_refs()