from datetime import datetime
from typing import Any, Dict, List, Optional, Union
from uuid import UUID

from sqlalchemy import select, and_, func, or_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.booking import Booking, BookingStatus, PaymentStatus
from app.models.property import UnavailableDate
from app.schemas.booking import BookingCreate, BookingUpdate, BookingFilter


async def get(db: AsyncSession, id: UUID) -> Optional[Booking]:
    result = await db.execute(
        select(Booking)
        .filter(Booking.id == id)
        .options(selectinload(Booking.property))
    )
    return result.scalars().first()


async def get_multi(
    db: AsyncSession, *, skip: int = 0, limit: int = 100, user_id: Optional[UUID] = None
) -> List[Booking]:
    query = select(Booking).options(selectinload(Booking.property))
    
    if user_id:
        query = query.filter(Booking.user_id == user_id)
    
    query = query.offset(skip).limit(limit)
    result = await db.execute(query)
    return result.scalars().all()


async def create(db: AsyncSession, *, obj_in: BookingCreate, user_id: UUID) -> Booking:
    # Calculate total price based on property and dates
    property_query = select(app.models.property.Property).filter(
        app.models.property.Property.id == obj_in.property_id
    )
    property_result = await db.execute(property_query)
    property_obj = property_result.scalars().first()
    
    if not property_obj:
        raise ValueError("Property not found")
    
    # Parse dates
    check_in = datetime.fromisoformat(obj_in.check_in_date)
    check_out = datetime.fromisoformat(obj_in.check_out_date)
    
    # Calculate number of nights
    nights = (check_out - check_in).days
    
    # Calculate price
    total_price = (property_obj.base_price * nights) + property_obj.cleaning_fee
    
    # Create booking
    db_obj = Booking(
        property_id=obj_in.property_id,
        user_id=user_id,
        check_in_date=obj_in.check_in_date,
        check_out_date=obj_in.check_out_date,
        number_of_guests=obj_in.number_of_guests,
        guest_name=obj_in.guest_name,
        guest_email=obj_in.guest_email,
        guest_phone=obj_in.guest_phone,
        special_requests=obj_in.special_requests,
        channel=obj_in.channel,
        external_id=obj_in.external_id,
        status=BookingStatus.PENDING,
        total_price=total_price,
        payment_status=PaymentStatus.PENDING
    )
    
    db.add(db_obj)
    await db.commit()
    await db.refresh(db_obj)
    
    # Create unavailable date for property
    unavailable_date = UnavailableDate(
        property_id=obj_in.property_id,
        date_from=obj_in.check_in_date,
        date_to=obj_in.check_out_date,
        reason=f"Booking {db_obj.id}"
    )
    db.add(unavailable_date)
    await db.commit()
    
    return db_obj


async def update(
    db: AsyncSession, *, db_obj: Booking, obj_in: Union[BookingUpdate, Dict[str, Any]]
) -> Booking:
    if isinstance(obj_in, dict):
        update_data = obj_in
    else:
        update_data = obj_in.model_dump(exclude_unset=True)
    
    # Update fields
    for field in update_data:
        if hasattr(db_obj, field):
            setattr(db_obj, field, update_data[field])
    
    db.add(db_obj)
    await db.commit()
    await db.refresh(db_obj)
    return db_obj


async def delete(db: AsyncSession, *, id: UUID) -> Optional[Booking]:
    booking = await get(db, id)
    if booking:
        # Remove related unavailable dates
        unavailable_dates = await db.execute(
            select(UnavailableDate).filter(
                UnavailableDate.property_id == booking.property_id,
                UnavailableDate.reason.like(f"Booking {booking.id}%")
            )
        )
        for date in unavailable_dates.scalars().all():
            await db.delete(date)
        
        # Delete booking
        await db.delete(booking)
        await db.commit()
    return booking


async def search(
    db: AsyncSession, *, filter_params: BookingFilter, skip: int = 0, limit: int = 100
) -> List[Booking]:
    query = select(Booking).options(selectinload(Booking.property))
    
    if filter_params.property_id:
        query = query.filter(Booking.property_id == filter_params.property_id)
    
    if filter_params.user_id:
        query = query.filter(Booking.user_id == filter_params.user_id)
    
    if filter_params.status:
        query = query.filter(Booking.status == filter_params.status)
    
    if filter_params.payment_status:
        query = query.filter(Booking.payment_status == filter_params.payment_status)
    
    if filter_params.channel:
        query = query.filter(Booking.channel == filter_params.channel)
    
    if filter_params.date_from and filter_params.date_to:
        # Find bookings that overlap with the given date range
        query = query.filter(
            or_(
                and_(
                    Booking.check_in_date <= filter_params.date_to,
                    Booking.check_out_date >= filter_params.date_from
                )
            )
        )
    
    query = query.offset(skip).limit(limit)
    result = await db.execute(query)
    return result.scalars().all()


async def check_availability(
    db: AsyncSession, *, property_id: UUID, check_in_date: str, check_out_date: str
) -> bool:
    # Check for overlapping bookings
    overlapping_bookings = await db.execute(
        select(Booking).filter(
            Booking.property_id == property_id,
            Booking.status.not_in([BookingStatus.CANCELLED, BookingStatus.NO_SHOW]),
            or_(
                and_(
                    Booking.check_in_date <= check_out_date,
                    Booking.check_out_date >= check_in_date
                )
            )
        )
    )
    
    if overlapping_bookings.scalars().first():
        return False
    
    # Check for unavailable dates
    unavailable_dates = await db.execute(
        select(UnavailableDate).filter(
            UnavailableDate.property_id == property_id,
            or_(
                and_(
                    UnavailableDate.date_from <= check_out_date,
                    UnavailableDate.date_to >= check_in_date
                )
            )
        )
    )
    
    if unavailable_dates.scalars().first():
        return False
    
    return True


async def get_property_bookings(
    db: AsyncSession, *, property_id: UUID, skip: int = 0, limit: int = 100
) -> List[Booking]:
    result = await db.execute(
        select(Booking)
        .filter(Booking.property_id == property_id)
        .options(selectinload(Booking.property))
        .offset(skip)
        .limit(limit)
    )
    return result.scalars().all()


async def get_user_bookings(
    db: AsyncSession, *, user_id: UUID, skip: int = 0, limit: int = 100
) -> List[Booking]:
    result = await db.execute(
        select(Booking)
        .filter(Booking.user_id == user_id)
        .options(selectinload(Booking.property))
        .offset(skip)
        .limit(limit)
    )
    return result.scalars().all()