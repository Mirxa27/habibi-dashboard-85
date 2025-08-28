from typing import Optional
import asyncio
from sqlalchemy.ext.asyncio import AsyncEngine
from sqlalchemy import text

from app.core.config import settings
from app.db.session import engine, SessionLocal
from app.db.base import Base
from app.crud import user as crud_user
from app.schemas.user import UserCreate


async def _init_db(engine: AsyncEngine) -> None:
    """Create all tables (if not using Alembic yet) and seed initial data."""
    # 1. Create database schema (no-op if migrations already applied)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    # 2. Seed super admin user
    async with SessionLocal() as session:
        superuser_email: str = settings.FIRST_SUPERUSER
        superuser_password: str = settings.FIRST_SUPERUSER_PASSWORD

        if not superuser_email or not superuser_password:
            # Skip seeding if env vars absent
            return

        existing = await crud_user.get_by_email(session, email=superuser_email)
        if existing:
            return  # Already seeded

        user_in = UserCreate(
            email=superuser_email,
            password=superuser_password,
            is_superuser=True,
            is_active=True,
            first_name="Admin",
            last_name="User",
        )
        await crud_user.create(session, obj_in=user_in)
        print("✅ Super admin user created ->", superuser_email)


def init() -> None:
    """Entry point for synchronous invocation (e.g., `python -m app.db.init_db`)."""
    asyncio.run(_init_db(engine))


if __name__ == "__main__":
    init()