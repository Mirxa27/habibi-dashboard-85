from typing import Any, Dict, Optional, Union, List, Tuple
from uuid import UUID
from datetime import datetime, timedelta, date
from decimal import Decimal

from sqlalchemy import select, func, and_, or_, text
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.crud.base import CRUDBase
from app.models.booking import Booking, BookingStatus, PaymentStatus
from app.models.property import Property
from app.models.user import User
from app.schemas.booking import BookingCreate, BookingUpdate


class CRUDBooking(CRUDBase[Booking, BookingCreate, BookingUpdate]):
    async def create_with_validation(
        self, 
        db: AsyncSession, 
        *, 
        obj_in: BookingCreate, 
        user_id: UUID
    ) -> Tuple[Optional[Booking], Optional[str]]:
        """Create a booking with availability validation and price calculation."""
        # Get property details
        property_obj = await db.execute(
            select(Property).where(Property.id == obj_in.property_id)
        )
        property_obj = property_obj.scalar_one_or_none()
        
        if not property_obj:
            return None, "Property not found"
        
        if not property_obj.is_active:
            return None, "Property is not available for booking"
        
        # Validate guest count
        if obj_in.number_of_guests > property_obj.max_guests:
            return None, f"Maximum {property_obj.max_guests} guests allowed"
        
        # Validate date range
        check_in = datetime.fromisoformat(obj_in.check_in_date).date()
        check_out = datetime.fromisoformat(obj_in.check_out_date).date()
        
        if check_in >= check_out:
            return None, "Check-out date must be after check-in date"
        
        if check_in < date.today():
            return None, "Check-in date cannot be in the past"
        
        # Calculate nights
        nights = (check_out - check_in).days
        
        if nights < property_obj.min_nights:
            return None, f"Minimum {property_obj.min_nights} nights required"
        
        if property_obj.max_nights and nights > property_obj.max_nights:
            return None, f"Maximum {property_obj.max_nights} nights allowed"
        
        # Check availability
        is_available = await self.check_availability(
            db,
            property_id=obj_in.property_id,
            check_in_date=obj_in.check_in_date,
            check_out_date=obj_in.check_out_date
        )
        
        if not is_available:
            return None, "Property is not available for selected dates"
        
        # Calculate total price
        total_price = await self.calculate_total_price(
            db,
            property_id=obj_in.property_id,
            check_in_date=obj_in.check_in_date,
            check_out_date=obj_in.check_out_date,
            number_of_guests=obj_in.number_of_guests
        )
        
        # Get user details for guest info
        user = await db.execute(select(User).where(User.id == user_id))
        user = user.scalar_one_or_none()
        
        if not user:
            return None, "User not found"
        
        # Create booking
        create_data = obj_in.dict()
        create_data.update({
            "user_id": user_id,
            "total_price": total_price,
            "guest_name": f"{user.first_name} {user.last_name}".strip() or user.email,
            "guest_email": user.email,
            "guest_phone": user.phone_number,
            "status": BookingStatus.PENDING,
            "payment_status": PaymentStatus.PENDING
        })
        
        db_obj = Booking(**create_data)
        db.add(db_obj)
        await db.commit()
        await db.refresh(db_obj)
        
        return db_obj, None

    async def check_availability(
        self,
        db: AsyncSession,
        *,
        property_id: UUID,
        check_in_date: str,
        check_out_date: str,
        exclude_booking_id: Optional[UUID] = None
    ) -> bool:
        """Check if property is available for given date range."""
        # Check existing bookings
        query = select(Booking).where(
            and_(
                Booking.property_id == property_id,
                Booking.status.in_([BookingStatus.CONFIRMED, BookingStatus.PENDING]),
                or_(
                    # Overlapping date ranges
                    and_(
                        Booking.check_in_date <= check_in_date,
                        Booking.check_out_date > check_in_date
                    ),
                    and_(
                        Booking.check_in_date < check_out_date,
                        Booking.check_out_date >= check_out_date
                    ),
                    and_(
                        Booking.check_in_date >= check_in_date,
                        Booking.check_out_date <= check_out_date
                    )
                )
            )
        )
        
        if exclude_booking_id:
            query = query.where(Booking.id != exclude_booking_id)
        
        result = await db.execute(query)
        conflicts = result.scalars().all()
        
        return len(conflicts) == 0

    async def calculate_total_price(
        self,
        db: AsyncSession,
        *,
        property_id: UUID,
        check_in_date: str,
        check_out_date: str,
        number_of_guests: int
    ) -> float:
        """Calculate total booking price including all fees."""
        property_obj = await db.execute(
            select(Property).where(Property.id == property_id)
        )
        property_obj = property_obj.scalar_one_or_none()
        
        if not property_obj:
            return 0.0
        
        # Calculate nights
        check_in = datetime.fromisoformat(check_in_date).date()
        check_out = datetime.fromisoformat(check_out_date).date()
        nights = (check_out - check_in).days
        
        # Base price calculation
        base_total = property_obj.base_price * nights
        
        # Add cleaning fee
        cleaning_fee = property_obj.cleaning_fee or 0
        
        # Add security deposit
        security_deposit = property_obj.security_deposit or 0
        
        # TODO: Add seasonal pricing, weekend surcharges, etc.
        # TODO: Add guest-based pricing adjustments
        
        total_price = base_total + cleaning_fee + security_deposit
        
        return round(total_price, 2)

    async def get_user_bookings(
        self,
        db: AsyncSession,
        *,
        user_id: UUID,
        status: Optional[BookingStatus] = None,
        skip: int = 0,
        limit: int = 100
    ) -> List[Booking]:
        """Get bookings for a specific user."""
        filters = {"user_id": user_id}
        if status:
            filters["status"] = status
            
        return await self.get_multi(
            db, 
            skip=skip, 
            limit=limit, 
            filters=filters,
            order_by="created_at",
            order_desc=True
        )

    async def get_property_bookings(
        self,
        db: AsyncSession,
        *,
        property_id: UUID,
        status: Optional[BookingStatus] = None,
        date_from: Optional[str] = None,
        date_to: Optional[str] = None,
        skip: int = 0,
        limit: int = 100
    ) -> List[Booking]:
        """Get bookings for a specific property."""
        query = select(Booking).where(Booking.property_id == property_id)
        
        if status:
            query = query.where(Booking.status == status)
        
        if date_from:
            query = query.where(Booking.check_in_date >= date_from)
        
        if date_to:
            query = query.where(Booking.check_out_date <= date_to)
        
        query = query.order_by(Booking.check_in_date.asc())
        query = query.offset(skip).limit(limit)
        
        result = await db.execute(query)
        return result.scalars().all()

    async def get_upcoming_bookings(
        self,
        db: AsyncSession,
        *,
        days_ahead: int = 30,
        skip: int = 0,
        limit: int = 100
    ) -> List[Booking]:
        """Get upcoming bookings."""
        today = date.today().isoformat()
        future_date = (date.today() + timedelta(days=days_ahead)).isoformat()
        
        query = select(Booking).where(
            and_(
                Booking.check_in_date >= today,
                Booking.check_in_date <= future_date,
                Booking.status.in_([BookingStatus.CONFIRMED, BookingStatus.PENDING])
            )
        )
        
        query = query.order_by(Booking.check_in_date.asc())
        query = query.offset(skip).limit(limit)
        
        result = await db.execute(query)
        return result.scalars().all()

    async def get_checking_in_today(self, db: AsyncSession) -> List[Booking]:
        """Get bookings checking in today."""
        today = date.today().isoformat()
        
        query = select(Booking).where(
            and_(
                Booking.check_in_date == today,
                Booking.status == BookingStatus.CONFIRMED
            )
        )
        
        result = await db.execute(query)
        return result.scalars().all()

    async def get_checking_out_today(self, db: AsyncSession) -> List[Booking]:
        """Get bookings checking out today."""
        today = date.today().isoformat()
        
        query = select(Booking).where(
            and_(
                Booking.check_out_date == today,
                Booking.status == BookingStatus.CONFIRMED
            )
        )
        
        result = await db.execute(query)
        return result.scalars().all()

    async def confirm_booking(
        self, db: AsyncSession, *, booking_id: UUID
    ) -> Optional[Booking]:
        """Confirm a pending booking."""
        booking = await self.get(db, id=booking_id)
        if not booking or booking.status != BookingStatus.PENDING:
            return None
        
        # Check if still available
        is_available = await self.check_availability(
            db,
            property_id=booking.property_id,
            check_in_date=booking.check_in_date,
            check_out_date=booking.check_out_date,
            exclude_booking_id=booking_id
        )
        
        if not is_available:
            return None
        
        booking.status = BookingStatus.CONFIRMED
        booking.updated_at = datetime.utcnow()
        db.add(booking)
        await db.commit()
        await db.refresh(booking)
        
        return booking

    async def cancel_booking(
        self, 
        db: AsyncSession, 
        *, 
        booking_id: UUID,
        reason: Optional[str] = None
    ) -> Optional[Booking]:
        """Cancel a booking."""
        booking = await self.get(db, id=booking_id)
        if not booking:
            return None
        
        if booking.status in [BookingStatus.CANCELLED, BookingStatus.COMPLETED]:
            return None
        
        booking.status = BookingStatus.CANCELLED
        booking.updated_at = datetime.utcnow()
        
        # Add cancellation reason to payment details
        if reason:
            payment_details = booking.payment_details or {}
            payment_details["cancellation_reason"] = reason
            payment_details["cancelled_at"] = datetime.utcnow().isoformat()
            booking.payment_details = payment_details
        
        db.add(booking)
        await db.commit()
        await db.refresh(booking)
        
        return booking

    async def complete_booking(
        self, db: AsyncSession, *, booking_id: UUID
    ) -> Optional[Booking]:
        """Mark booking as completed (after checkout)."""
        booking = await self.get(db, id=booking_id)
        if not booking or booking.status != BookingStatus.CONFIRMED:
            return None
        
        booking.status = BookingStatus.COMPLETED
        booking.updated_at = datetime.utcnow()
        db.add(booking)
        await db.commit()
        await db.refresh(booking)
        
        return booking

    async def update_payment_status(
        self,
        db: AsyncSession,
        *,
        booking_id: UUID,
        payment_status: PaymentStatus,
        payment_details: Optional[Dict[str, Any]] = None
    ) -> Optional[Booking]:
        """Update booking payment status."""
        booking = await self.get(db, id=booking_id)
        if not booking:
            return None
        
        booking.payment_status = payment_status
        
        if payment_details:
            existing_details = booking.payment_details or {}
            existing_details.update(payment_details)
            booking.payment_details = existing_details
        
        booking.updated_at = datetime.utcnow()
        db.add(booking)
        await db.commit()
        await db.refresh(booking)
        
        return booking

    async def get_booking_stats(self, db: AsyncSession) -> Dict[str, Any]:
        """Get booking statistics."""
        # Total bookings
        total_bookings = await db.execute(select(func.count(Booking.id)))
        
        # Bookings by status
        status_stats = await db.execute(
            select(Booking.status, func.count(Booking.id))
            .group_by(Booking.status)
        )
        
        # Revenue stats
        confirmed_revenue = await db.execute(
            select(func.sum(Booking.total_price))
            .where(Booking.status == BookingStatus.CONFIRMED)
        )
        
        completed_revenue = await db.execute(
            select(func.sum(Booking.total_price))
            .where(Booking.status == BookingStatus.COMPLETED)
        )
        
        # Bookings this month
        current_month_start = date.today().replace(day=1).isoformat()
        monthly_bookings = await db.execute(
            select(func.count(Booking.id))
            .where(Booking.created_at >= current_month_start)
        )
        
        # Average booking value
        avg_booking_value = await db.execute(
            select(func.avg(Booking.total_price))
            .where(Booking.status.in_([BookingStatus.CONFIRMED, BookingStatus.COMPLETED]))
        )
        
        # Occupancy rate (simplified - needs more complex calculation for accurate rate)
        thirty_days_ago = (date.today() - timedelta(days=30)).isoformat()
        recent_nights_booked = await db.execute(
            select(func.sum(
                func.extract('day', 
                    func.cast(Booking.check_out_date, text('date')) - 
                    func.cast(Booking.check_in_date, text('date'))
                )
            ))
            .where(
                and_(
                    Booking.check_in_date >= thirty_days_ago,
                    Booking.status.in_([BookingStatus.CONFIRMED, BookingStatus.COMPLETED])
                )
            )
        )
        
        return {
            "total_bookings": total_bookings.scalar(),
            "status_breakdown": dict(status_stats.all()),
            "confirmed_revenue": float(confirmed_revenue.scalar() or 0),
            "completed_revenue": float(completed_revenue.scalar() or 0),
            "monthly_bookings": monthly_bookings.scalar(),
            "average_booking_value": float(avg_booking_value.scalar() or 0),
            "recent_nights_booked": int(recent_nights_booked.scalar() or 0),
        }

    async def get_calendar_data(
        self,
        db: AsyncSession,
        *,
        property_id: UUID,
        year: int,
        month: int
    ) -> Dict[str, Any]:
        """Get calendar data for a property for a specific month."""
        # Get first and last day of month
        first_day = date(year, month, 1)
        if month == 12:
            last_day = date(year + 1, 1, 1) - timedelta(days=1)
        else:
            last_day = date(year, month + 1, 1) - timedelta(days=1)
        
        # Get bookings for the month
        bookings = await db.execute(
            select(Booking)
            .where(
                and_(
                    Booking.property_id == property_id,
                    or_(
                        and_(
                            Booking.check_in_date <= last_day.isoformat(),
                            Booking.check_out_date >= first_day.isoformat()
                        )
                    ),
                    Booking.status.in_([
                        BookingStatus.PENDING, 
                        BookingStatus.CONFIRMED, 
                        BookingStatus.COMPLETED
                    ])
                )
            )
            .order_by(Booking.check_in_date)
        )
        
        bookings_list = bookings.scalars().all()
        
        # Format calendar data
        calendar_data = {}
        current_date = first_day
        
        while current_date <= last_day:
            date_str = current_date.isoformat()
            calendar_data[date_str] = {
                "available": True,
                "bookings": [],
                "price": None  # TODO: Get dynamic pricing
            }
            
            # Check if date has bookings
            for booking in bookings_list:
                booking_start = datetime.fromisoformat(booking.check_in_date).date()
                booking_end = datetime.fromisoformat(booking.check_out_date).date()
                
                if booking_start <= current_date < booking_end:
                    calendar_data[date_str]["available"] = False
                    calendar_data[date_str]["bookings"].append({
                        "id": str(booking.id),
                        "guest_name": booking.guest_name,
                        "status": booking.status.value,
                        "check_in": booking.check_in_date,
                        "check_out": booking.check_out_date
                    })
            
            current_date += timedelta(days=1)
        
        return {
            "year": year,
            "month": month,
            "calendar": calendar_data,
            "bookings_summary": [
                {
                    "id": str(b.id),
                    "guest_name": b.guest_name,
                    "check_in": b.check_in_date,
                    "check_out": b.check_out_date,
                    "status": b.status.value,
                    "total_price": b.total_price
                }
                for b in bookings_list
            ]
        }


booking = CRUDBooking(Booking)