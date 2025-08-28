from typing import Any, List, Dict, Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app import crud, models, schemas
from app.api import deps
from app.core.config import settings
from app.db.session import get_db

router = APIRouter()


@router.get("/dashboard", response_model=Dict[str, Any])
async def get_admin_dashboard(
    current_user: models.User = Depends(deps.get_current_active_superuser),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Get admin dashboard data with system overview."""
    
    # Get user statistics
    user_stats = await crud.user.get_user_stats(db)
    
    # Get property statistics
    property_stats = await crud.property.get_property_stats(db)
    
    # Get booking statistics
    booking_stats = await crud.booking.get_booking_stats(db)
    
    # Get investment statistics
    investment_stats = await crud.investment.get_investment_stats(db)
    
    # Get owner statistics
    owner_stats = await crud.owner.get_owner_stats(db)
    
    # Get recent activity (simplified - in production, you'd have an activity log)
    recent_users = await crud.user.get_users_by_role(
        db, is_superuser=False, skip=0, limit=5
    )
    
    recent_bookings = await crud.booking.get_upcoming_bookings(
        db, days_ahead=7, limit=10
    )
    
    # System health checks
    system_health = {
        "database_connected": True,  # If we got here, DB is connected
        "total_tables": len([
            "user", "property", "booking", "transaction", 
            "financialreport", "investment", "owner"
        ]),
        "system_uptime": "Mock uptime data",  # In production, track actual uptime
    }
    
    return {
        "user_stats": user_stats,
        "property_stats": property_stats,
        "booking_stats": booking_stats,
        "investment_stats": investment_stats,
        "owner_stats": owner_stats,
        "system_health": system_health,
        "recent_activity": {
            "recent_users": [
                {
                    "id": str(user.id),
                    "name": f"{user.first_name} {user.last_name}".strip(),
                    "email": user.email,
                    "created_at": user.created_at.isoformat()
                }
                for user in recent_users
            ],
            "recent_bookings": [
                {
                    "id": str(booking.id),
                    "guest_name": booking.guest_name,
                    "check_in_date": booking.check_in_date,
                    "total_price": booking.total_price,
                    "status": booking.status.value
                }
                for booking in recent_bookings
            ]
        }
    }


@router.get("/users", response_model=Dict[str, Any])
async def get_admin_users(
    skip: int = 0,
    limit: int = 100,
    search: Optional[str] = None,
    is_active: Optional[bool] = None,
    is_superuser: Optional[bool] = None,
    current_user: models.User = Depends(deps.get_current_active_superuser),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Get users for admin management."""
    
    if search:
        users = await crud.user.search_users(
            db, search_term=search, skip=skip, limit=limit
        )
    else:
        users = await crud.user.get_users_by_role(
            db, 
            is_superuser=is_superuser,
            is_active=is_active,
            skip=skip, 
            limit=limit
        )
    
    total_count = await crud.user.count(db)
    
    return {
        "users": [
            {
                "id": str(user.id),
                "email": user.email,
                "first_name": user.first_name,
                "last_name": user.last_name,
                "phone_number": user.phone_number,
                "is_active": user.is_active,
                "is_superuser": user.is_superuser,
                "created_at": user.created_at.isoformat(),
                "updated_at": user.updated_at.isoformat()
            }
            for user in users
        ],
        "total_count": total_count,
        "skip": skip,
        "limit": limit
    }


@router.post("/users/{user_id}/activate")
async def activate_user(
    user_id: UUID,
    current_user: models.User = Depends(deps.get_current_active_superuser),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Activate a user."""
    user = await crud.user.activate(db, id=user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    return {"message": "User activated successfully", "user_id": str(user_id)}


@router.post("/users/{user_id}/deactivate")
async def deactivate_user(
    user_id: UUID,
    current_user: models.User = Depends(deps.get_current_active_superuser),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Deactivate a user."""
    user = await crud.user.get(db, id=user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Don't allow deactivating superusers
    if user.is_superuser:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot deactivate superuser"
        )
    
    user = await crud.user.soft_delete(db, id=user_id)
    return {"message": "User deactivated successfully", "user_id": str(user_id)}


@router.post("/users/bulk-activate")
async def bulk_activate_users(
    user_ids: List[UUID],
    current_user: models.User = Depends(deps.get_current_active_superuser),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Bulk activate users."""
    activated_users = await crud.user.bulk_activate(db, user_ids=user_ids)
    return {
        "message": f"Activated {len(activated_users)} users",
        "activated_count": len(activated_users)
    }


@router.post("/users/bulk-deactivate")
async def bulk_deactivate_users(
    user_ids: List[UUID],
    current_user: models.User = Depends(deps.get_current_active_superuser),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Bulk deactivate users."""
    deactivated_users = await crud.user.bulk_deactivate(db, user_ids=user_ids)
    return {
        "message": f"Deactivated {len(deactivated_users)} users",
        "deactivated_count": len(deactivated_users)
    }


@router.get("/properties", response_model=Dict[str, Any])
async def get_admin_properties(
    skip: int = 0,
    limit: int = 100,
    search: Optional[str] = None,
    city: Optional[str] = None,
    property_type: Optional[str] = None,
    is_active: Optional[bool] = None,
    current_user: models.User = Depends(deps.get_current_active_superuser),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Get properties for admin management."""
    
    if search:
        properties = await crud.property.search_properties(
            db,
            search_term=search,
            city=city,
            property_type=property_type,
            is_active=is_active if is_active is not None else True,
            skip=skip,
            limit=limit
        )
    else:
        filters = {}
        if city:
            filters["city"] = city
        if property_type:
            filters["property_type"] = property_type
        if is_active is not None:
            filters["is_active"] = is_active
        
        properties = await crud.property.get_multi(
            db, skip=skip, limit=limit, filters=filters
        )
    
    total_count = await crud.property.count(db)
    
    return {
        "properties": [
            {
                "id": str(prop.id),
                "name": prop.name,
                "address": prop.address,
                "city": prop.city,
                "property_type": prop.property_type,
                "bedrooms": prop.bedrooms,
                "max_guests": prop.max_guests,
                "base_price": prop.base_price,
                "is_active": prop.is_active,
                "is_featured": prop.is_featured,
                "owner_id": str(prop.owner_id),
                "created_at": prop.created_at.isoformat()
            }
            for prop in properties
        ],
        "total_count": total_count,
        "skip": skip,
        "limit": limit
    }


@router.post("/properties/{property_id}/toggle-featured")
async def toggle_property_featured(
    property_id: UUID,
    current_user: models.User = Depends(deps.get_current_active_superuser),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Toggle featured status of a property."""
    property_obj = await crud.property.toggle_featured(db, property_id=property_id)
    if not property_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Property not found"
        )
    return {
        "message": "Property featured status updated",
        "property_id": str(property_id),
        "is_featured": property_obj.is_featured
    }


@router.post("/properties/bulk-update-status")
async def bulk_update_property_status(
    property_ids: List[UUID],
    is_active: bool,
    current_user: models.User = Depends(deps.get_current_active_superuser),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Bulk update property status."""
    updated_properties = await crud.property.bulk_update_status(
        db, property_ids=property_ids, is_active=is_active
    )
    return {
        "message": f"Updated {len(updated_properties)} properties",
        "updated_count": len(updated_properties)
    }


@router.get("/bookings", response_model=Dict[str, Any])
async def get_admin_bookings(
    skip: int = 0,
    limit: int = 100,
    status: Optional[str] = None,
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    current_user: models.User = Depends(deps.get_current_active_superuser),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Get bookings for admin management."""
    
    filters = {}
    if status:
        filters["status"] = status
    
    bookings = await crud.booking.get_multi(
        db, skip=skip, limit=limit, filters=filters
    )
    
    total_count = await crud.booking.count(db, filters=filters)
    
    return {
        "bookings": [
            {
                "id": str(booking.id),
                "property_id": str(booking.property_id),
                "user_id": str(booking.user_id),
                "guest_name": booking.guest_name,
                "guest_email": booking.guest_email,
                "check_in_date": booking.check_in_date,
                "check_out_date": booking.check_out_date,
                "number_of_guests": booking.number_of_guests,
                "total_price": booking.total_price,
                "status": booking.status.value,
                "payment_status": booking.payment_status.value,
                "created_at": booking.created_at.isoformat()
            }
            for booking in bookings
        ],
        "total_count": total_count,
        "skip": skip,
        "limit": limit
    }


@router.get("/financial-reports", response_model=Dict[str, Any])
async def get_admin_financial_reports(
    skip: int = 0,
    limit: int = 100,
    property_id: Optional[UUID] = None,
    period: Optional[str] = None,
    current_user: models.User = Depends(deps.get_current_active_superuser),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Get financial reports for admin management."""
    
    filters = {}
    if property_id:
        filters["property_id"] = property_id
    if period:
        filters["period"] = period
    
    reports = await crud.financial_report.get_multi(
        db, skip=skip, limit=limit, filters=filters
    )
    
    total_count = await crud.financial_report.count(db, filters=filters)
    
    return {
        "reports": [
            {
                "id": str(report.id),
                "property_id": str(report.property_id) if report.property_id else None,
                "period": report.period,
                "start_date": report.start_date,
                "end_date": report.end_date,
                "total_revenue": report.total_revenue,
                "total_expenses": report.total_expenses,
                "net_income": report.net_income,
                "occupancy_rate": report.occupancy_rate,
                "is_final": report.is_final,
                "created_at": report.created_at.isoformat()
            }
            for report in reports
        ],
        "total_count": total_count,
        "skip": skip,
        "limit": limit
    }


@router.post("/financial-reports/generate-monthly")
async def generate_monthly_financial_report(
    year: int,
    month: int,
    property_id: Optional[UUID] = None,
    finalize: bool = False,
    current_user: models.User = Depends(deps.get_current_active_superuser),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Generate monthly financial report."""
    
    report = await crud.financial_report.generate_monthly_report(
        db,
        property_id=property_id,
        year=year,
        month=month,
        finalize=finalize
    )
    
    return {
        "message": "Monthly financial report generated",
        "report_id": str(report.id),
        "property_id": str(report.property_id) if report.property_id else None,
        "period": f"{year}-{month:02d}",
        "total_revenue": report.total_revenue,
        "total_expenses": report.total_expenses,
        "net_income": report.net_income
    }


@router.get("/system-settings", response_model=Dict[str, Any])
async def get_system_settings(
    current_user: models.User = Depends(deps.get_current_active_superuser),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Get system configuration settings."""
    
    # In a real implementation, these would be stored in a settings table
    # For now, return configuration from settings
    return {
        "project_name": settings.PROJECT_NAME,
        "backend_cors_origins": settings.BACKEND_CORS_ORIGINS,
        "access_token_expire_minutes": settings.ACCESS_TOKEN_EXPIRE_MINUTES,
        "refresh_token_expire_days": settings.REFRESH_TOKEN_EXPIRE_DAYS,
        "max_login_attempts": settings.MAX_LOGIN_ATTEMPTS,
        "lockout_duration_minutes": settings.LOCKOUT_DURATION_MINUTES,
        "default_payment_processor": settings.DEFAULT_PAYMENT_PROCESSOR,
        "paypal_sandbox": settings.PAYPAL_SANDBOX,
        "frontend_url": settings.FRONTEND_URL,
        "smtp_settings": {
            "smtp_host": settings.SMTP_HOST,
            "smtp_port": settings.SMTP_PORT,
            "smtp_tls": settings.SMTP_TLS,
            "emails_from_name": settings.EMAILS_FROM_NAME,
            "emails_from_email": settings.EMAILS_FROM_EMAIL
        }
    }


@router.get("/owners/attention-needed", response_model=Dict[str, Any])
async def get_owners_needing_attention(
    current_user: models.User = Depends(deps.get_current_active_superuser),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Get owners that need admin attention."""
    
    attention_data = await crud.owner.get_owners_needing_attention(db)
    
    return {
        "summary": {
            "unsigned_agreements": len(attention_data["unsigned_agreements"]),
            "missing_bank_details": len(attention_data["missing_bank_details"]),
            "missing_commission_rates": len(attention_data["missing_commission_rates"])
        },
        "details": attention_data
    }


@router.post("/owners/{owner_id}/commission-rate")
async def update_owner_commission_rate(
    owner_id: UUID,
    commission_rate: float,
    current_user: models.User = Depends(deps.get_current_active_superuser),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Update owner's commission rate."""
    
    try:
        owner = await crud.owner.update_commission_rate(
            db, owner_id=owner_id, commission_rate=commission_rate
        )
        if not owner:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Owner not found"
            )
        return {
            "message": "Commission rate updated successfully",
            "owner_id": str(owner_id),
            "commission_rate": commission_rate
        }
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )


@router.get("/analytics/overview", response_model=Dict[str, Any])
async def get_analytics_overview(
    current_user: models.User = Depends(deps.get_current_active_superuser),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Get analytics overview for admin dashboard."""
    
    # Get various statistics
    user_stats = await crud.user.get_user_stats(db)
    property_stats = await crud.property.get_property_stats(db)
    booking_stats = await crud.booking.get_booking_stats(db)
    investment_stats = await crud.investment.get_investment_stats(db)
    
    # Calculate key metrics
    total_revenue = booking_stats.get("completed_revenue", 0)
    total_properties = property_stats.get("total_properties", 0)
    total_bookings = booking_stats.get("total_bookings", 0)
    average_booking_value = booking_stats.get("average_booking_value", 0)
    
    # Revenue per property
    revenue_per_property = total_revenue / total_properties if total_properties > 0 else 0
    
    return {
        "key_metrics": {
            "total_revenue": total_revenue,
            "total_properties": total_properties,
            "total_bookings": total_bookings,
            "total_users": user_stats.get("total_users", 0),
            "average_booking_value": average_booking_value,
            "revenue_per_property": revenue_per_property
        },
        "growth_metrics": {
            "recent_users": user_stats.get("recent_users", 0),
            "recent_properties": property_stats.get("recent_properties", 0),
            "monthly_bookings": booking_stats.get("monthly_bookings", 0)
        },
        "distribution": {
            "property_types": property_stats.get("property_types", {}),
            "booking_status": booking_stats.get("status_breakdown", {}),
            "investment_types": investment_stats.get("type_breakdown", {})
        }
    }