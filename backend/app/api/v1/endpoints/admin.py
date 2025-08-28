from typing import Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_, or_
from datetime import datetime, timedelta
from app import crud, models, schemas
from app.api import deps
from app.db.session import get_async_session
from app.models import (
    User, Role, Permission, Property, Booking, 
    Transaction, SystemSetting, AuditLog, MaintenanceRequest
)

router = APIRouter()

# ============= Dashboard & Analytics =============

@router.get("/dashboard/stats")
async def get_dashboard_stats(
    db: AsyncSession = Depends(get_async_session),
    current_user: models.User = Depends(deps.get_current_superuser)
) -> Any:
    """
    Get admin dashboard statistics
    """
    # User statistics
    total_users = await db.execute(select(func.count()).select_from(User))
    active_users = await db.execute(
        select(func.count()).select_from(User).where(User.is_active == True)
    )
    verified_users = await db.execute(
        select(func.count()).select_from(User).where(User.is_verified == True)
    )
    
    # Property statistics
    total_properties = await db.execute(select(func.count()).select_from(Property))
    active_properties = await db.execute(
        select(func.count()).select_from(Property).where(Property.status == "active")
    )
    
    # Booking statistics
    total_bookings = await db.execute(select(func.count()).select_from(Booking))
    active_bookings = await db.execute(
        select(func.count()).select_from(Booking).where(
            and_(
                Booking.status == "confirmed",
                Booking.check_out_date >= datetime.utcnow().date()
            )
        )
    )
    
    # Transaction statistics
    total_revenue = await db.execute(
        select(func.sum(Transaction.amount)).select_from(Transaction).where(
            and_(
                Transaction.transaction_type == "payment",
                Transaction.status == "completed"
            )
        )
    )
    
    # Maintenance statistics
    open_maintenance = await db.execute(
        select(func.count()).select_from(MaintenanceRequest).where(
            MaintenanceRequest.status.in_(["open", "in_progress"])
        )
    )
    
    return {
        "users": {
            "total": total_users.scalar() or 0,
            "active": active_users.scalar() or 0,
            "verified": verified_users.scalar() or 0
        },
        "properties": {
            "total": total_properties.scalar() or 0,
            "active": active_properties.scalar() or 0
        },
        "bookings": {
            "total": total_bookings.scalar() or 0,
            "active": active_bookings.scalar() or 0
        },
        "financials": {
            "total_revenue": float(total_revenue.scalar() or 0)
        },
        "maintenance": {
            "open_requests": open_maintenance.scalar() or 0
        }
    }

@router.get("/dashboard/recent-activity")
async def get_recent_activity(
    db: AsyncSession = Depends(get_async_session),
    current_user: models.User = Depends(deps.get_current_superuser),
    limit: int = Query(20, le=100)
) -> Any:
    """
    Get recent system activity
    """
    result = await db.execute(
        select(AuditLog)
        .order_by(AuditLog.created_at.desc())
        .limit(limit)
    )
    activities = result.scalars().all()
    
    return activities

# ============= User Management =============

@router.get("/users", response_model=List[schemas.User])
async def get_users(
    db: AsyncSession = Depends(get_async_session),
    current_user: models.User = Depends(deps.get_current_superuser),
    skip: int = 0,
    limit: int = Query(100, le=1000),
    search: Optional[str] = None,
    role: Optional[str] = None,
    is_active: Optional[bool] = None
) -> Any:
    """
    Get all users with filters
    """
    query = select(User)
    
    # Apply filters
    if search:
        search_pattern = f"%{search}%"
        query = query.where(
            or_(
                User.email.ilike(search_pattern),
                User.first_name.ilike(search_pattern),
                User.last_name.ilike(search_pattern)
            )
        )
    
    if is_active is not None:
        query = query.where(User.is_active == is_active)
    
    if role:
        query = query.join(User.roles).where(Role.name == role)
    
    query = query.offset(skip).limit(limit)
    result = await db.execute(query)
    users = result.scalars().all()
    
    return users

@router.post("/users/{user_id}/assign-role")
async def assign_user_role(
    user_id: str,
    role_name: str,
    db: AsyncSession = Depends(get_async_session),
    current_user: models.User = Depends(deps.get_current_superuser)
) -> Any:
    """
    Assign role to user
    """
    user = await crud.user.get(db, id=user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    success = await crud.user.assign_role(
        db, user=user, role_name=role_name, assigned_by=current_user
    )
    
    if not success:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to assign role"
        )
    
    # Log action
    audit_log = AuditLog(
        user_id=current_user.id,
        action="assign_role",
        resource_type="user",
        resource_id=user_id,
        new_values={"role": role_name}
    )
    db.add(audit_log)
    await db.commit()
    
    return {"message": "Role assigned successfully"}

@router.delete("/users/{user_id}")
async def delete_user(
    user_id: str,
    db: AsyncSession = Depends(get_async_session),
    current_user: models.User = Depends(deps.get_current_superuser)
) -> Any:
    """
    Delete user (soft delete by deactivating)
    """
    user = await crud.user.get(db, id=user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    if user.is_superuser:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Cannot delete superuser"
        )
    
    # Soft delete
    await crud.user.update(
        db,
        db_obj=user,
        obj_in={"is_active": False}
    )
    
    # Log action
    audit_log = AuditLog(
        user_id=current_user.id,
        action="delete_user",
        resource_type="user",
        resource_id=user_id
    )
    db.add(audit_log)
    await db.commit()
    
    return {"message": "User deactivated successfully"}

# ============= Role & Permission Management =============

@router.get("/roles", response_model=List[schemas.Role])
async def get_roles(
    db: AsyncSession = Depends(get_async_session),
    current_user: models.User = Depends(deps.get_current_superuser)
) -> Any:
    """
    Get all roles
    """
    result = await db.execute(select(Role))
    roles = result.scalars().all()
    return roles

@router.post("/roles", response_model=schemas.Role)
async def create_role(
    role_in: schemas.RoleCreate,
    db: AsyncSession = Depends(get_async_session),
    current_user: models.User = Depends(deps.get_current_superuser)
) -> Any:
    """
    Create new role
    """
    # Check if role exists
    result = await db.execute(
        select(Role).where(Role.name == role_in.name)
    )
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Role already exists"
        )
    
    role = Role(**role_in.dict())
    db.add(role)
    await db.commit()
    await db.refresh(role)
    
    # Log action
    audit_log = AuditLog(
        user_id=current_user.id,
        action="create_role",
        resource_type="role",
        resource_id=str(role.id),
        new_values=role_in.dict()
    )
    db.add(audit_log)
    await db.commit()
    
    return role

@router.post("/roles/{role_id}/permissions")
async def assign_role_permissions(
    role_id: str,
    permission_ids: List[str],
    db: AsyncSession = Depends(get_async_session),
    current_user: models.User = Depends(deps.get_current_superuser)
) -> Any:
    """
    Assign permissions to role
    """
    # Get role
    result = await db.execute(
        select(Role).where(Role.id == role_id)
    )
    role = result.scalar_one_or_none()
    
    if not role:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Role not found"
        )
    
    if role.is_system:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Cannot modify system role"
        )
    
    # Get permissions
    result = await db.execute(
        select(Permission).where(Permission.id.in_(permission_ids))
    )
    permissions = result.scalars().all()
    
    # Assign permissions
    role.permissions = permissions
    await db.commit()
    
    # Log action
    audit_log = AuditLog(
        user_id=current_user.id,
        action="assign_permissions",
        resource_type="role",
        resource_id=role_id,
        new_values={"permission_ids": permission_ids}
    )
    db.add(audit_log)
    await db.commit()
    
    return {"message": "Permissions assigned successfully"}

# ============= System Settings Management =============

@router.get("/settings")
async def get_settings(
    db: AsyncSession = Depends(get_async_session),
    current_user: models.User = Depends(deps.get_current_superuser),
    category: Optional[str] = None
) -> Any:
    """
    Get system settings
    """
    query = select(SystemSetting)
    if category:
        query = query.where(SystemSetting.category == category)
    
    result = await db.execute(query)
    settings = result.scalars().all()
    
    # Group by category
    grouped = {}
    for setting in settings:
        if setting.category not in grouped:
            grouped[setting.category] = {}
        grouped[setting.category][setting.key] = {
            "value": setting.value,
            "description": setting.description,
            "is_public": setting.is_public
        }
    
    return grouped

@router.put("/settings")
async def update_settings(
    settings_data: dict,
    db: AsyncSession = Depends(get_async_session),
    current_user: models.User = Depends(deps.get_current_superuser)
) -> Any:
    """
    Update system settings
    
    Format: {
        "category": {
            "key": value,
            ...
        },
        ...
    }
    """
    updated = []
    
    for category, settings in settings_data.items():
        for key, value in settings.items():
            # Get existing setting
            result = await db.execute(
                select(SystemSetting).where(
                    and_(
                        SystemSetting.category == category,
                        SystemSetting.key == key
                    )
                )
            )
            setting = result.scalar_one_or_none()
            
            if setting:
                # Update existing
                old_value = setting.value
                setting.value = value
                setting.updated_by = current_user.id
                
                # Log change
                audit_log = AuditLog(
                    user_id=current_user.id,
                    action="update_setting",
                    resource_type="system_setting",
                    resource_id=str(setting.id),
                    old_values={"value": old_value},
                    new_values={"value": value}
                )
                db.add(audit_log)
            else:
                # Create new
                setting = SystemSetting(
                    category=category,
                    key=key,
                    value=value,
                    updated_by=current_user.id
                )
                db.add(setting)
                
                # Log creation
                audit_log = AuditLog(
                    user_id=current_user.id,
                    action="create_setting",
                    resource_type="system_setting",
                    new_values={"category": category, "key": key, "value": value}
                )
                db.add(audit_log)
            
            updated.append(f"{category}.{key}")
    
    await db.commit()
    
    return {"message": "Settings updated successfully", "updated": updated}

# ============= Property Management =============

@router.get("/properties")
async def get_all_properties(
    db: AsyncSession = Depends(get_async_session),
    current_user: models.User = Depends(deps.get_current_superuser),
    skip: int = 0,
    limit: int = Query(100, le=1000),
    status: Optional[str] = None,
    property_type: Optional[str] = None
) -> Any:
    """
    Get all properties with admin access
    """
    query = select(Property)
    
    if status:
        query = query.where(Property.status == status)
    if property_type:
        query = query.where(Property.property_type == property_type)
    
    query = query.offset(skip).limit(limit)
    result = await db.execute(query)
    properties = result.scalars().all()
    
    return properties

@router.put("/properties/{property_id}/status")
async def update_property_status(
    property_id: str,
    status: str,
    db: AsyncSession = Depends(get_async_session),
    current_user: models.User = Depends(deps.get_current_superuser)
) -> Any:
    """
    Update property status
    """
    result = await db.execute(
        select(Property).where(Property.id == property_id)
    )
    property = result.scalar_one_or_none()
    
    if not property:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Property not found"
        )
    
    old_status = property.status
    property.status = status
    
    # Log action
    audit_log = AuditLog(
        user_id=current_user.id,
        action="update_property_status",
        resource_type="property",
        resource_id=property_id,
        old_values={"status": old_status},
        new_values={"status": status}
    )
    db.add(audit_log)
    await db.commit()
    
    return {"message": "Property status updated successfully"}

# ============= Transaction Management =============

@router.get("/transactions")
async def get_all_transactions(
    db: AsyncSession = Depends(get_async_session),
    current_user: models.User = Depends(deps.get_current_superuser),
    skip: int = 0,
    limit: int = Query(100, le=1000),
    status: Optional[str] = None,
    transaction_type: Optional[str] = None,
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None
) -> Any:
    """
    Get all transactions
    """
    query = select(Transaction)
    
    if status:
        query = query.where(Transaction.status == status)
    if transaction_type:
        query = query.where(Transaction.transaction_type == transaction_type)
    if start_date:
        query = query.where(Transaction.created_at >= start_date)
    if end_date:
        query = query.where(Transaction.created_at <= end_date)
    
    query = query.order_by(Transaction.created_at.desc()).offset(skip).limit(limit)
    result = await db.execute(query)
    transactions = result.scalars().all()
    
    return transactions

@router.post("/transactions/{transaction_id}/refund")
async def refund_transaction(
    transaction_id: str,
    amount: Optional[float] = None,
    reason: str = None,
    db: AsyncSession = Depends(get_async_session),
    current_user: models.User = Depends(deps.get_current_superuser)
) -> Any:
    """
    Process refund for transaction
    """
    # Get original transaction
    result = await db.execute(
        select(Transaction).where(Transaction.id == transaction_id)
    )
    transaction = result.scalar_one_or_none()
    
    if not transaction:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Transaction not found"
        )
    
    if transaction.status != "completed":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Can only refund completed transactions"
        )
    
    # Create refund transaction
    refund_amount = amount or float(transaction.amount)
    refund = Transaction(
        user_id=transaction.user_id,
        property_id=transaction.property_id,
        booking_id=transaction.booking_id,
        transaction_type="refund",
        category=transaction.category,
        amount=refund_amount,
        currency=transaction.currency,
        status="pending",
        description=f"Refund for transaction {transaction.reference_number}. Reason: {reason}",
        reference_number=Transaction().generate_reference(),
        metadata={
            "original_transaction_id": str(transaction_id),
            "reason": reason,
            "processed_by": str(current_user.id)
        }
    )
    db.add(refund)
    
    # Log action
    audit_log = AuditLog(
        user_id=current_user.id,
        action="process_refund",
        resource_type="transaction",
        resource_id=transaction_id,
        new_values={
            "refund_amount": refund_amount,
            "reason": reason
        }
    )
    db.add(audit_log)
    await db.commit()
    
    # TODO: Process actual refund through payment gateway
    
    return {"message": "Refund initiated successfully", "refund_id": str(refund.id)}

# ============= Maintenance Management =============

@router.get("/maintenance")
async def get_all_maintenance_requests(
    db: AsyncSession = Depends(get_async_session),
    current_user: models.User = Depends(deps.get_current_superuser),
    status: Optional[str] = None,
    priority: Optional[str] = None
) -> Any:
    """
    Get all maintenance requests
    """
    query = select(MaintenanceRequest)
    
    if status:
        query = query.where(MaintenanceRequest.status == status)
    if priority:
        query = query.where(MaintenanceRequest.priority == priority)
    
    query = query.order_by(MaintenanceRequest.created_at.desc())
    result = await db.execute(query)
    requests = result.scalars().all()
    
    return requests

@router.put("/maintenance/{request_id}/assign")
async def assign_maintenance_request(
    request_id: str,
    assignee_id: str,
    db: AsyncSession = Depends(get_async_session),
    current_user: models.User = Depends(deps.get_current_superuser)
) -> Any:
    """
    Assign maintenance request to staff
    """
    # Get request
    result = await db.execute(
        select(MaintenanceRequest).where(MaintenanceRequest.id == request_id)
    )
    request = result.scalar_one_or_none()
    
    if not request:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Maintenance request not found"
        )
    
    # Get assignee
    assignee = await crud.user.get(db, id=assignee_id)
    if not assignee:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Assignee not found"
        )
    
    # Update request
    request.assigned_to = assignee_id
    request.status = "in_progress"
    
    # Log action
    audit_log = AuditLog(
        user_id=current_user.id,
        action="assign_maintenance",
        resource_type="maintenance_request",
        resource_id=request_id,
        new_values={"assignee_id": assignee_id}
    )
    db.add(audit_log)
    await db.commit()
    
    return {"message": "Maintenance request assigned successfully"}

# ============= Audit Logs =============

@router.get("/audit-logs")
async def get_audit_logs(
    db: AsyncSession = Depends(get_async_session),
    current_user: models.User = Depends(deps.get_current_superuser),
    user_id: Optional[str] = None,
    action: Optional[str] = None,
    resource_type: Optional[str] = None,
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    skip: int = 0,
    limit: int = Query(100, le=1000)
) -> Any:
    """
    Get audit logs with filters
    """
    query = select(AuditLog)
    
    if user_id:
        query = query.where(AuditLog.user_id == user_id)
    if action:
        query = query.where(AuditLog.action == action)
    if resource_type:
        query = query.where(AuditLog.resource_type == resource_type)
    if start_date:
        query = query.where(AuditLog.created_at >= start_date)
    if end_date:
        query = query.where(AuditLog.created_at <= end_date)
    
    query = query.order_by(AuditLog.created_at.desc()).offset(skip).limit(limit)
    result = await db.execute(query)
    logs = result.scalars().all()
    
    return logs

# ============= System Health =============

@router.get("/health/database")
async def check_database_health(
    db: AsyncSession = Depends(get_async_session),
    current_user: models.User = Depends(deps.get_current_superuser)
) -> Any:
    """
    Check database health
    """
    try:
        # Test database connection
        result = await db.execute(select(func.now()))
        db_time = result.scalar()
        
        # Get table statistics
        tables = [
            "users", "properties", "bookings", "transactions",
            "investments", "maintenance_requests"
        ]
        
        stats = {}
        for table in tables:
            count_result = await db.execute(
                f"SELECT COUNT(*) FROM {table}"
            )
            stats[table] = count_result.scalar()
        
        return {
            "status": "healthy",
            "database_time": db_time,
            "table_counts": stats
        }
    except Exception as e:
        return {
            "status": "unhealthy",
            "error": str(e)
        }

@router.post("/backup/trigger")
async def trigger_backup(
    db: AsyncSession = Depends(get_async_session),
    current_user: models.User = Depends(deps.get_current_superuser)
) -> Any:
    """
    Trigger database backup
    """
    # TODO: Implement actual backup logic
    # This would typically trigger a backup job
    
    # Log action
    audit_log = AuditLog(
        user_id=current_user.id,
        action="trigger_backup",
        resource_type="system",
        metadata={"timestamp": datetime.utcnow().isoformat()}
    )
    db.add(audit_log)
    await db.commit()
    
    return {"message": "Backup triggered successfully", "job_id": "backup_" + datetime.utcnow().strftime("%Y%m%d_%H%M%S")}