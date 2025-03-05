from typing import Any, Dict, List, Optional, Union
from uuid import UUID

from sqlalchemy import select, func, or_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.property import Property, UnavailableDate
from app.schemas.property import PropertyCreate, PropertyUpdate, PropertyFilter, UnavailableDateCreate


async def get(db: AsyncSession, id: UUID) -> Optional[Property]:
    result = await db.execute(
        select(Property)
        .filter(Property.id == id)
        .options(selectinload(Property.unavailable_dates))
    )
    return result.scalars().first()


async def get_multi(
    db: AsyncSession, *, skip: int = 0, limit: int = 100, owner_id: Optional[UUID] = None
) -> List[Property]:
    query = select(Property).options(selectinload(Property.unavailable_dates))
    
    if owner_id:
        query = query.filter(Property.owner_id == owner_id)
    
    query = query.offset(skip).limit(limit)
    result = await db.execute(query)
    return result.scalars().all()


async def create(db: AsyncSession, *, obj_in: PropertyCreate, owner_id: UUID) -> Property:
    # Convert Pydantic model to dict and remove owner_id if present
    create_data = obj_in.dict()
    
    # Create new property instance with owner_id
    db_obj = Property(**create_data, owner_id=owner_id)
    db.add(db_obj)
    await db.commit()
    await db.refresh(db_obj)
    return db_obj


async def update(
    db: AsyncSession, 
    *, 
    db_obj: Property, 
    obj_in: Union[PropertyUpdate, Dict[str, Any]]
) -> Property:
    if isinstance(obj_in, dict):
        update_data = obj_in
    else:
        update_data = obj_in.model_dump(exclude_unset=True)
    
    for field in update_data:
        if hasattr(db_obj, field):
            setattr(db_obj, field, update_data[field])
    
    db.add(db_obj)
    await db.commit()
    await db.refresh(db_obj)
    return db_obj


async def delete(db: AsyncSession, *, id: UUID) -> Optional[Property]:
    property_obj = await get(db, id)
    if property_obj:
        await db.delete(property_obj)
        await db.commit()
    return property_obj


async def search(
    db: AsyncSession, 
    *, 
    filter_params: PropertyFilter,
    skip: int = 0, 
    limit: int = 100
) -> List[Property]:
    query = select(Property).options(selectinload(Property.unavailable_dates))
    
    # Apply filters
    if filter_params.city:
        query = query.filter(func.lower(Property.city) == filter_params.city.lower())
    
    if filter_params.state:
        query = query.filter(func.lower(Property.state) == filter_params.state.lower())
    
    if filter_params.country:
        query = query.filter(func.lower(Property.country) == filter_params.country.lower())
    
    if filter_params.property_type:
        query = query.filter(Property.property_type == filter_params.property_type)
    
    if filter_params.min_bedrooms is not None:
        query = query.filter(Property.bedrooms >= filter_params.min_bedrooms)
    
    if filter_params.min_bathrooms is not None:
        query = query.filter(Property.bathrooms >= filter_params.min_bathrooms)
    
    if filter_params.min_guests is not None:
        query = query.filter(Property.max_guests >= filter_params.min_guests)
    
    if filter_params.max_price is not None:
        query = query.filter(Property.base_price <= filter_params.max_price)
    
    if filter_params.min_price is not None:
        query = query.filter(Property.base_price >= filter_params.min_price)
    
    if filter_params.amenities:
        # For each amenity, check if it's in the amenities array
        for amenity in filter_params.amenities:
            query = query.filter(Property.amenities.contains([amenity]))
    
    # Filter for availability
    if filter_params.available_from and filter_params.available_to:
        # This is a simplified version - in a real implementation, you'd need a more
        # sophisticated query to check availability based on bookings and unavailable dates
        unavailable_properties = (
            select(UnavailableDate.property_id)
            .filter(
                or_(
                    (UnavailableDate.date_from <= filter_params.available_to) & 
                    (UnavailableDate.date_to >= filter_params.available_from)
                )
            )
        )
        query = query.filter(Property.id.not_in(unavailable_properties))
    
    # Only return active properties
    query = query.filter(Property.is_active == True)
    
    # Apply pagination
    query = query.offset(skip).limit(limit)
    
    result = await db.execute(query)
    return result.scalars().all()


async def get_featured_properties(db: AsyncSession, limit: int = 6) -> List[Property]:
    query = (
        select(Property)
        .filter(Property.is_featured == True, Property.is_active == True)
        .limit(limit)
    )
    result = await db.execute(query)
    return result.scalars().all()


# UnavailableDate operations
async def create_unavailable_date(
    db: AsyncSession, *, obj_in: UnavailableDateCreate
) -> UnavailableDate:
    db_obj = UnavailableDate(
        property_id=obj_in.property_id,
        date_from=obj_in.date_from,
        date_to=obj_in.date_to,
        reason=obj_in.reason
    )
    db.add(db_obj)
    await db.commit()
    await db.refresh(db_obj)
    return db_obj


async def delete_unavailable_date(db: AsyncSession, *, id: UUID) -> Optional[UnavailableDate]:
    result = await db.execute(select(UnavailableDate).filter(UnavailableDate.id == id))
    unavailable_date = result.scalars().first()
    if unavailable_date:
        await db.delete(unavailable_date)
        await db.commit()
    return unavailable_date