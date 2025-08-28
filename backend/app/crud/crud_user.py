from typing import Any, Dict, Optional, Union, List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_
from app.core.security import get_password_hash, verify_password
from app.crud.base import CRUDBase
from app.models.user import User, Role, Permission
from app.schemas.user import UserCreate, UserUpdate


class CRUDUser(CRUDBase[User, UserCreate, UserUpdate]):
    async def get_by_email(self, db: AsyncSession, *, email: str) -> Optional[User]:
        """Get user by email"""
        result = await db.execute(
            select(User).where(User.email == email)
        )
        return result.scalar_one_or_none()

    async def create(self, db: AsyncSession, *, obj_in: UserCreate) -> User:
        """Create new user with hashed password"""
        db_obj = User(
            email=obj_in.email,
            hashed_password=get_password_hash(obj_in.password),
            first_name=obj_in.first_name,
            last_name=obj_in.last_name,
            phone_number=obj_in.phone_number,
            is_active=obj_in.is_active,
            is_superuser=obj_in.is_superuser,
            is_verified=obj_in.is_verified if hasattr(obj_in, 'is_verified') else False
        )
        db.add(db_obj)
        await db.commit()
        await db.refresh(db_obj)
        
        # Assign default role
        if obj_in.role:
            await self.assign_role(db, user=db_obj, role_name=obj_in.role)
        
        return db_obj

    async def update(
        self, db: AsyncSession, *, db_obj: User, obj_in: Union[UserUpdate, Dict[str, Any]]
    ) -> User:
        """Update user"""
        if isinstance(obj_in, dict):
            update_data = obj_in
        else:
            update_data = obj_in.dict(exclude_unset=True)
        
        if "password" in update_data:
            hashed_password = get_password_hash(update_data["password"])
            del update_data["password"]
            update_data["hashed_password"] = hashed_password
        
        return await super().update(db, db_obj=db_obj, obj_in=update_data)

    async def authenticate(self, db: AsyncSession, *, email: str, password: str) -> Optional[User]:
        """Authenticate user"""
        user = await self.get_by_email(db, email=email)
        if not user:
            return None
        if not verify_password(password, user.hashed_password):
            return None
        if not user.is_active:
            return None
        return user

    async def is_active(self, user: User) -> bool:
        """Check if user is active"""
        return user.is_active

    async def is_superuser(self, user: User) -> bool:
        """Check if user is superuser"""
        return user.is_superuser

    async def is_verified(self, user: User) -> bool:
        """Check if user is verified"""
        return user.is_verified

    async def assign_role(self, db: AsyncSession, *, user: User, role_name: str, assigned_by: User = None) -> bool:
        """Assign role to user"""
        result = await db.execute(
            select(Role).where(Role.name == role_name)
        )
        role = result.scalar_one_or_none()
        
        if not role:
            return False
        
        if role not in user.roles:
            user.roles.append(role)
            await db.commit()
        
        return True

    async def remove_role(self, db: AsyncSession, *, user: User, role_name: str) -> bool:
        """Remove role from user"""
        result = await db.execute(
            select(Role).where(Role.name == role_name)
        )
        role = result.scalar_one_or_none()
        
        if not role:
            return False
        
        if role in user.roles:
            user.roles.remove(role)
            await db.commit()
        
        return True

    async def get_user_permissions(self, db: AsyncSession, *, user: User) -> List[Permission]:
        """Get all permissions for a user"""
        permissions = []
        
        # Get permissions from all user roles
        for role in user.roles:
            permissions.extend(role.permissions)
        
        # Remove duplicates
        unique_permissions = list({p.id: p for p in permissions}.values())
        
        return unique_permissions

    async def has_permission(self, db: AsyncSession, *, user: User, resource: str, action: str) -> bool:
        """Check if user has specific permission"""
        if user.is_superuser:
            return True
        
        permissions = await self.get_user_permissions(db, user=user)
        
        for permission in permissions:
            if permission.resource == resource and permission.action == action:
                return True
        
        return False

    async def search_users(
        self,
        db: AsyncSession,
        *,
        query: str,
        skip: int = 0,
        limit: int = 100
    ) -> List[User]:
        """Search users by name or email"""
        search_query = f"%{query}%"
        result = await db.execute(
            select(User)
            .where(
                or_(
                    User.email.ilike(search_query),
                    User.first_name.ilike(search_query),
                    User.last_name.ilike(search_query)
                )
            )
            .offset(skip)
            .limit(limit)
        )
        return result.scalars().all()

    async def get_active_users(
        self,
        db: AsyncSession,
        *,
        skip: int = 0,
        limit: int = 100
    ) -> List[User]:
        """Get active users"""
        result = await db.execute(
            select(User)
            .where(User.is_active == True)
            .offset(skip)
            .limit(limit)
        )
        return result.scalars().all()

    async def verify_user(self, db: AsyncSession, *, user: User) -> User:
        """Verify user account"""
        user.is_verified = True
        user.verification_token = None
        await db.commit()
        await db.refresh(user)
        return user

    async def update_last_login(self, db: AsyncSession, *, user: User) -> User:
        """Update user's last login timestamp"""
        from datetime import datetime
        user.last_login = datetime.utcnow()
        await db.commit()
        await db.refresh(user)
        return user


user = CRUDUser(User)