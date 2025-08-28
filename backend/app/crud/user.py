from typing import Any, Dict, Optional, Union, List
from uuid import UUID
from datetime import datetime, timedelta

from sqlalchemy import select, func, and_, or_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.security import get_password_hash, verify_password, generate_password_reset_token
from app.crud.base import CRUDBase
from app.models.user import User
from app.schemas.user import UserCreate, UserUpdate


class CRUDUser(CRUDBase[User, UserCreate, UserUpdate]):
    async def get_by_email(self, db: AsyncSession, *, email: str) -> Optional[User]:
        """Get user by email address."""
        result = await db.execute(select(User).where(User.email == email))
        return result.scalar_one_or_none()

    async def create(self, db: AsyncSession, *, obj_in: UserCreate) -> User:
        """Create a new user with hashed password."""
        create_data = obj_in.dict()
        create_data.pop("password", None)
        
        db_obj = User(
            **create_data,
            hashed_password=get_password_hash(obj_in.password),
        )
        db.add(db_obj)
        await db.commit()
        await db.refresh(db_obj)
        return db_obj

    async def update(
        self, 
        db: AsyncSession, 
        *, 
        db_obj: User, 
        obj_in: Union[UserUpdate, Dict[str, Any]]
    ) -> User:
        """Update user with password hashing if password is provided."""
        if isinstance(obj_in, dict):
            update_data = obj_in
        else:
            update_data = obj_in.dict(exclude_unset=True)
        
        if "password" in update_data and update_data["password"]:
            hashed_password = get_password_hash(update_data["password"])
            del update_data["password"]
            update_data["hashed_password"] = hashed_password
        
        return await super().update(db, db_obj=db_obj, obj_in=update_data)

    async def authenticate(
        self, db: AsyncSession, *, email: str, password: str
    ) -> Optional[User]:
        """Authenticate user with email and password."""
        user = await self.get_by_email(db, email=email)
        if not user:
            return None
        if not user.is_active:
            return None
        if not verify_password(password, user.hashed_password):
            return None
        return user

    async def create_superuser(self, db: AsyncSession, *, obj_in: UserCreate) -> User:
        """Create a superuser."""
        create_data = obj_in.dict()
        create_data["is_superuser"] = True
        create_data["is_active"] = True
        
        db_obj = User(
            **{k: v for k, v in create_data.items() if k != "password"},
            hashed_password=get_password_hash(obj_in.password),
        )
        db.add(db_obj)
        await db.commit()
        await db.refresh(db_obj)
        return db_obj

    async def get_users_by_role(
        self, 
        db: AsyncSession, 
        *, 
        is_superuser: Optional[bool] = None,
        is_active: Optional[bool] = None,
        skip: int = 0,
        limit: int = 100
    ) -> List[User]:
        """Get users filtered by role and status."""
        filters = {}
        if is_superuser is not None:
            filters["is_superuser"] = is_superuser
        if is_active is not None:
            filters["is_active"] = is_active
        
        return await self.get_multi(db, skip=skip, limit=limit, filters=filters)

    async def search_users(
        self, 
        db: AsyncSession, 
        *, 
        search_term: str,
        skip: int = 0,
        limit: int = 100
    ) -> List[User]:
        """Search users by name, email, or phone."""
        return await self.search(
            db,
            search_term=search_term,
            search_fields=["first_name", "last_name", "email", "phone_number"],
            skip=skip,
            limit=limit
        )

    async def get_user_stats(self, db: AsyncSession) -> Dict[str, int]:
        """Get user statistics."""
        total_users = await db.execute(select(func.count(User.id)))
        active_users = await db.execute(
            select(func.count(User.id)).where(User.is_active == True)
        )
        superusers = await db.execute(
            select(func.count(User.id)).where(User.is_superuser == True)
        )
        
        # Users created in last 30 days
        thirty_days_ago = datetime.utcnow() - timedelta(days=30)
        recent_users = await db.execute(
            select(func.count(User.id)).where(User.created_at >= thirty_days_ago)
        )
        
        return {
            "total_users": total_users.scalar(),
            "active_users": active_users.scalar(),
            "superusers": superusers.scalar(),
            "recent_users": recent_users.scalar(),
        }

    async def bulk_activate(
        self, db: AsyncSession, *, user_ids: List[UUID]
    ) -> List[User]:
        """Bulk activate users."""
        users = []
        for user_id in user_ids:
            user = await self.get(db, id=user_id)
            if user:
                user.is_active = True
                user.updated_at = datetime.utcnow()
                db.add(user)
                users.append(user)
        
        await db.commit()
        for user in users:
            await db.refresh(user)
        
        return users

    async def bulk_deactivate(
        self, db: AsyncSession, *, user_ids: List[UUID]
    ) -> List[User]:
        """Bulk deactivate users."""
        users = []
        for user_id in user_ids:
            user = await self.get(db, id=user_id)
            if user and not user.is_superuser:  # Don't deactivate superusers
                user.is_active = False
                user.updated_at = datetime.utcnow()
                db.add(user)
                users.append(user)
        
        await db.commit()
        for user in users:
            await db.refresh(user)
        
        return users

    def is_active(self, user: User) -> bool:
        """Check if user is active."""
        return user.is_active

    def is_superuser(self, user: User) -> bool:
        """Check if user is superuser."""
        return user.is_superuser


user = CRUDUser(User)