from typing import Any, Dict

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app import models, schemas
from app.api import deps
from app.core.config import settings as app_settings
from app.db.session import get_db

router = APIRouter()


@router.get("/public", response_model=Dict[str, Any])
async def read_public_settings() -> Any:
    return {
        "project_name": app_settings.PROJECT_NAME,
        "frontend_url": app_settings.FRONTEND_URL,
        "default_payment_processor": app_settings.DEFAULT_PAYMENT_PROCESSOR,
        "environment": app_settings.ENVIRONMENT,
    }


@router.get("/private", response_model=Dict[str, Any])
async def read_private_settings(
    current_user: models.User = Depends(deps.get_current_active_superuser),
) -> Any:
    return {
        "smtp_host": app_settings.SMTP_HOST,
        "smtp_port": app_settings.SMTP_PORT,
        "emails_from_email": app_settings.EMAILS_FROM_EMAIL,
        "stripe_configured": bool(app_settings.STRIPE_API_KEY),
        "paypal_configured": bool(app_settings.PAYPAL_CLIENT_ID and app_settings.PAYPAL_CLIENT_SECRET),
    }


@router.get("/app-config/{key}", response_model=schemas.AppConfig)
async def get_app_config(
    key: str,
    db: AsyncSession = Depends(get_db),
    current_user: models.User = Depends(deps.get_current_active_superuser),
) -> Any:
    result = await db.execute(select(models.AppConfig).filter(models.AppConfig.key == key))
    cfg = result.scalars().first()
    if not cfg:
        raise HTTPException(status_code=404, detail="Config not found")
    return {"key": cfg.key, "data": cfg.data}


@router.put("/app-config/{key}", response_model=schemas.AppConfig)
async def upsert_app_config(
    key: str,
    payload: schemas.AppConfig,
    db: AsyncSession = Depends(get_db),
    current_user: models.User = Depends(deps.get_current_active_superuser),
) -> Any:
    if payload.key != key:
        raise HTTPException(status_code=400, detail="Key mismatch")
    result = await db.execute(select(models.AppConfig).filter(models.AppConfig.key == key))
    cfg = result.scalars().first()
    if cfg:
        cfg.data = payload.data
        db.add(cfg)
    else:
        cfg = models.AppConfig(key=key, data=payload.data)
        db.add(cfg)
    await db.commit()
    await db.refresh(cfg)
    return {"key": cfg.key, "data": cfg.data}

