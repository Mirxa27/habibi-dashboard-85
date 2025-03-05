from typing import Optional, List, Dict, Any
from uuid import UUID
from pydantic import BaseModel, Field, conint, confloat, EmailStr

from app.models.booking import BookingStatus, PaymentStatus


# Shared properties
class BookingBase(BaseModel):
    check_in_date: Optional[str] = None
    check_out_date: Optional[str] = None
    number_of_guests: Optional[conint(ge=1)] = None
    guest_name: Optional[str] = None
    guest_email: Optional[EmailStr] = None
    guest_phone: Optional[str] = None
    special_requests: Optional[str] = None
    channel: Optional[str] = None
    external_id: Optional[str] = None


# Properties to receive on booking creation
class BookingCreate(BookingBase):
    property_id: UUID
    check_in_date: str
    check_out_date: str
    number_of_guests: conint(ge=1)
    guest_name: str
    guest_email: EmailStr


# Properties to receive on booking update
class BookingUpdate(BookingBase):
    status: Optional[BookingStatus] = None
    payment_status: Optional[PaymentStatus] = None
    payment_details: Optional[Dict[str, Any]] = None


# Database properties
class BookingInDBBase(BookingBase):
    id: UUID
    property_id: UUID
    user_id: UUID
    status: BookingStatus
    total_price: float
    payment_status: PaymentStatus
    
    class Config:
        from_attributes = True


# Properties to return via API
class Booking(BookingInDBBase):
    pass


# Additional properties stored in DB
class BookingInDB(BookingInDBBase):
    payment_details: Optional[Dict[str, Any]] = None


# For booking search and filtering
class BookingFilter(BaseModel):
    property_id: Optional[UUID] = None
    user_id: Optional[UUID] = None
    status: Optional[BookingStatus] = None
    payment_status: Optional[PaymentStatus] = None
    date_from: Optional[str] = None
    date_to: Optional[str] = None
    channel: Optional[str] = None


# For availability checking
class AvailabilityCheck(BaseModel):
    property_id: UUID
    check_in_date: str
    check_out_date: str


class AvailabilityResponse(BaseModel):
    is_available: bool
    unavailable_reason: Optional[str] = None
    total_price: Optional[float] = None