from typing import Optional
from datetime import date, time, datetime
from decimal import Decimal

from sqlalchemy import Column, String, Integer, ForeignKey, Date, DateTime, DECIMAL, Text, Time, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from sqlalchemy import CheckConstraint

from app.db.base_class import Base


class Booking(Base):
    __tablename__ = "bookings"
    
    # References
    property_id = Column(UUID(as_uuid=True), ForeignKey("properties.id", ondelete="CASCADE"))
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"))
    booking_reference = Column(String(20), unique=True, nullable=False, index=True)
    
    # Status
    status = Column(String(50), default="pending")  # pending, confirmed, cancelled, completed, no_show
    
    # Dates
    check_in_date = Column(Date, nullable=False, index=True)
    check_out_date = Column(Date, nullable=False, index=True)
    
    # Guest Details
    guests_count = Column(Integer, default=1)
    adults_count = Column(Integer, default=1)
    children_count = Column(Integer, default=0)
    infants_count = Column(Integer, default=0)
    
    # Pricing
    base_price = Column(DECIMAL(10, 2))
    cleaning_fee = Column(DECIMAL(10, 2))
    service_fee = Column(DECIMAL(10, 2))
    taxes = Column(DECIMAL(10, 2))
    total_amount = Column(DECIMAL(10, 2), nullable=False)
    currency = Column(String(3), default="USD")
    
    # Payment
    payment_status = Column(String(50), default="pending")  # pending, partial, paid, refunded
    payment_method = Column(String(50))
    payment_reference = Column(String(255))
    
    # Guest Information
    special_requests = Column(Text)
    guest_notes = Column(Text)
    host_notes = Column(Text)
    
    # Check-in/out details
    check_in_time = Column(Time)
    check_out_time = Column(Time)
    actual_check_in = Column(DateTime)
    actual_check_out = Column(DateTime)
    
    # Cancellation
    cancellation_date = Column(DateTime)
    cancellation_reason = Column(Text)
    refund_amount = Column(DECIMAL(10, 2))
    refund_status = Column(String(50))
    
    # Reviews
    rating = Column(Integer)
    review = Column(Text)
    review_date = Column(DateTime)
    host_rating = Column(Integer)
    host_review = Column(Text)
    
    # Metadata
    metadata = Column(JSON, default=dict)
    
    # Relationships
    property = relationship("Property", back_populates="bookings")
    user = relationship("User", back_populates="bookings")
    transactions = relationship("Transaction", back_populates="booking")
    
    # Constraints
    __table_args__ = (
        CheckConstraint('rating >= 1 AND rating <= 5', name='check_rating_range'),
        CheckConstraint('host_rating >= 1 AND host_rating <= 5', name='check_host_rating_range'),
        CheckConstraint('check_out_date > check_in_date', name='check_date_order'),
    )
    
    @property
    def nights(self) -> int:
        """Calculate number of nights"""
        if self.check_in_date and self.check_out_date:
            return (self.check_out_date - self.check_in_date).days
        return 0
    
    @property
    def is_past(self) -> bool:
        """Check if booking is in the past"""
        return self.check_out_date < date.today()
    
    @property
    def is_current(self) -> bool:
        """Check if booking is currently active"""
        today = date.today()
        return self.check_in_date <= today <= self.check_out_date
    
    @property
    def is_future(self) -> bool:
        """Check if booking is in the future"""
        return self.check_in_date > date.today()
    
    def can_cancel(self) -> bool:
        """Check if booking can be cancelled"""
        if self.status in ['cancelled', 'completed']:
            return False
        if self.is_past:
            return False
        # Add more business logic for cancellation policy
        return True
    
    def generate_reference(self) -> str:
        """Generate unique booking reference"""
        import random
        import string
        prefix = "BK"
        timestamp = datetime.utcnow().strftime("%y%m%d")
        random_str = ''.join(random.choices(string.ascii_uppercase + string.digits, k=6))
        return f"{prefix}{timestamp}{random_str}"