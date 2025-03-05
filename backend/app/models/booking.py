from enum import Enum
from sqlalchemy import Column, String, ForeignKey, Float, Integer, Text, Enum as SQLEnum
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship

from app.db.base_class import Base


class BookingStatus(str, Enum):
    PENDING = "pending"
    CONFIRMED = "confirmed"
    CANCELLED = "cancelled"
    COMPLETED = "completed"
    NO_SHOW = "no_show"


class PaymentStatus(str, Enum):
    PENDING = "pending"
    PAID = "paid"
    PARTIALLY_PAID = "partially_paid"
    REFUNDED = "refunded"
    FAILED = "failed"


class Booking(Base):
    # Booking details
    property_id = Column(UUID(as_uuid=True), ForeignKey("property.id"), nullable=False)
    user_id = Column(UUID(as_uuid=True), ForeignKey("user.id"), nullable=False)
    check_in_date = Column(String, nullable=False)  # ISO format date
    check_out_date = Column(String, nullable=False)  # ISO format date
    number_of_guests = Column(Integer, nullable=False)
    
    # Booking status
    status = Column(SQLEnum(BookingStatus), nullable=False, default=BookingStatus.PENDING)
    
    # Payment info
    total_price = Column(Float, nullable=False)
    payment_status = Column(SQLEnum(PaymentStatus), nullable=False, default=PaymentStatus.PENDING)
    payment_details = Column(JSONB, nullable=True)
    
    # Guest info (copy from user but can be different for the booking)
    guest_name = Column(String, nullable=False)
    guest_email = Column(String, nullable=False)
    guest_phone = Column(String, nullable=True)
    
    # Additional info
    special_requests = Column(Text, nullable=True)
    channel = Column(String, nullable=True)  # Direct, Airbnb, Booking.com, etc.
    external_id = Column(String, nullable=True)  # ID in external system
    
    # Relationships
    property = relationship("Property", back_populates="bookings")
    user = relationship("User", back_populates="bookings")
    transactions = relationship("Transaction", back_populates="booking")