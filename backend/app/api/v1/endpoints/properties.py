from typing import Any, List, Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app import crud, models, schemas
from app.api import deps

router = APIRouter()


@router.get("/", response_model=List[schemas.Property])
async def read_properties(
    db: AsyncSession = Depends(deps.get_db),
    skip: int = 0,
    limit: int = 100,
    owner_id: Optional[UUID] = None,
    current_user: models.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Retrieve properties.
    """
    # If a specific owner_id is requested but user is not superuser and not the owner
    if owner_id and not current_user.is_superuser and owner_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )
    
    # If no owner_id specified and not superuser, only return owned properties
    if not owner_id and not current_user.is_superuser:
        owner_id = current_user.id
    
    properties = await crud.property.get_multi(
        db, skip=skip, limit=limit, owner_id=owner_id
    )
    return properties


@router.post("/", response_model=schemas.Property)
async def create_property(
    *,
    db: AsyncSession = Depends(deps.get_db),
    property_in: schemas.PropertyCreate,
    current_user: models.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Create new property.
    """
    property_obj = await crud.property.create(
        db=db, obj_in=property_in, owner_id=current_user.id
    )
    return property_obj


@router.get("/{property_id}", response_model=schemas.Property)
async def read_property(
    *,
    db: AsyncSession = Depends(deps.get_db),
    property_id: UUID,
    current_user: models.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Get property by ID.
    """
    property_obj = await crud.property.get(db=db, id=property_id)
    if not property_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Property not found"
        )
    
    # Check if user has permission to access this property
    if not current_user.is_superuser and property_obj.owner_id != current_user.id:
        # Check if user is a manager for this property
        is_manager = False
        for manager in property_obj.managers:
            if manager.id == current_user.id:
                is_manager = True
                break
        
        if not is_manager:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not enough permissions"
            )
    
    return property_obj


@router.put("/{property_id}", response_model=schemas.Property)
async def update_property(
    *,
    db: AsyncSession = Depends(deps.get_db),
    property_id: UUID,
    property_in: schemas.PropertyUpdate,
    current_user: models.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Update a property.
    """
    property_obj = await crud.property.get(db=db, id=property_id)
    if not property_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Property not found"
        )
    
    # Check if user has permission to update this property
    if not current_user.is_superuser and property_obj.owner_id != current_user.id:
        # Check if user is a manager for this property
        is_manager = False
        for manager in property_obj.managers:
            if manager.id == current_user.id:
                is_manager = True
                break
        
        if not is_manager:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not enough permissions"
            )
    
    property_obj = await crud.property.update(
        db=db, db_obj=property_obj, obj_in=property_in
    )
    return property_obj


@router.delete("/{property_id}", response_model=schemas.Property)
async def delete_property(
    *,
    db: AsyncSession = Depends(deps.get_db),
    property_id: UUID,
    current_user: models.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Delete a property.
    """
    property_obj = await crud.property.get(db=db, id=property_id)
    if not property_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Property not found"
        )
    
    # Only owner or superuser can delete a property
    if not current_user.is_superuser and property_obj.owner_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )
    
    property_obj = await crud.property.delete(db=db, id=property_id)
    return property_obj


@router.post("/search", response_model=List[schemas.Property])
async def search_properties(
    *,
    db: AsyncSession = Depends(deps.get_db),
    filter_params: schemas.PropertyFilter,
    skip: int = 0,
    limit: int = 100,
) -> Any:
    """
    Search properties with filters.
    """
    properties = await crud.property.search(
        db=db, filter_params=filter_params, skip=skip, limit=limit
    )
    return properties


@router.get("/featured", response_model=List[schemas.Property])
async def get_featured_properties(
    db: AsyncSession = Depends(deps.get_db),
    limit: int = 6,
) -> Any:
    """
    Get featured properties.
    """
    properties = await crud.property.get_featured_properties(db=db, limit=limit)
    return properties


# Unavailable dates endpoints
@router.post("/unavailable-dates", response_model=schemas.UnavailableDate)
async def create_unavailable_date(
    *,
    db: AsyncSession = Depends(deps.get_db),
    unavailable_date_in: schemas.UnavailableDateCreate,
    current_user: models.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Create a new unavailable date range.
    """
    property_obj = await crud.property.get(db=db, id=unavailable_date_in.property_id)
    if not property_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Property not found"
        )
    
    # Check if user has permission
    if not current_user.is_superuser and property_obj.owner_id != current_user.id:
        # Check if user is a manager
        is_manager = False
        for manager in property_obj.managers:
            if manager.id == current_user.id:
                is_manager = True
                break
        
        if not is_manager:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not enough permissions"
            )
    
    # Create unavailable date
    unavailable_date = await crud.property.create_unavailable_date(
        db=db, obj_in=unavailable_date_in
    )
    return unavailable_date


@router.delete("/unavailable-dates/{unavailable_date_id}", response_model=schemas.UnavailableDate)
async def delete_unavailable_date(
    *,
    db: AsyncSession = Depends(deps.get_db),
    unavailable_date_id: UUID,
    current_user: models.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Delete an unavailable date range.
    """
    # Get the unavailable date
    result = await db.execute(
        select(models.UnavailableDate).filter(models.UnavailableDate.id == unavailable_date_id)
    )
    unavailable_date = result.scalars().first()
    
    if not unavailable_date:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Unavailable date not found"
        )
    
    # Get the associated property
    property_obj = await crud.property.get(db=db, id=unavailable_date.property_id)
    
    # Check if user has permission
    if not current_user.is_superuser and property_obj.owner_id != current_user.id:
        # Check if user is a manager
        is_manager = False
        for manager in property_obj.managers:
            if manager.id == current_user.id:
                is_manager = True
                break
        
        if not is_manager:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not enough permissions"
            )
    
    # Delete the unavailable date
    unavailable_date = await crud.property.delete_unavailable_date(
        db=db, id=unavailable_date_id
    )
    return unavailable_date