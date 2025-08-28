from typing import Optional
from datetime import datetime
from decimal import Decimal

from sqlalchemy import Column, String, ForeignKey, DateTime, DECIMAL, Text, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.db.base_class import Base


class Transaction(Base):
    __tablename__ = "transactions"
    
    # References
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"))
    property_id = Column(UUID(as_uuid=True), ForeignKey("properties.id", ondelete="SET NULL"))
    booking_id = Column(UUID(as_uuid=True), ForeignKey("bookings.id", ondelete="SET NULL"))
    investment_id = Column(UUID(as_uuid=True), ForeignKey("investments.id", ondelete="SET NULL"))
    
    # Transaction Details
    transaction_type = Column(String(50), nullable=False)  # payment, refund, payout, fee, commission
    category = Column(String(50))  # rent, booking, investment, maintenance, utilities
    amount = Column(DECIMAL(15, 2), nullable=False)
    currency = Column(String(3), default="USD")
    status = Column(String(50), default="pending")  # pending, processing, completed, failed, reversed
    
    # Payment Information
    payment_method = Column(String(50))
    payment_gateway = Column(String(50))
    gateway_transaction_id = Column(String(255))
    gateway_response = Column(JSON)
    
    # Transaction Details
    description = Column(Text)
    reference_number = Column(String(50), unique=True, index=True)
    from_account = Column(String(255))
    to_account = Column(String(255))
    
    # Fees and Net Amount
    fee_amount = Column(DECIMAL(10, 2))
    net_amount = Column(DECIMAL(15, 2))
    
    # Processing Details
    processed_at = Column(DateTime)
    failed_at = Column(DateTime)
    failure_reason = Column(Text)
    
    # Metadata
    metadata = Column(JSON, default=dict)
    
    # Relationships
    user = relationship("User", back_populates="transactions")
    property = relationship("Property", back_populates="transactions")
    booking = relationship("Booking", back_populates="transactions")
    investment = relationship("Investment", back_populates="transactions")
    
    def generate_reference(self) -> str:
        """Generate unique transaction reference"""
        import random
        import string
        prefix = "TXN"
        timestamp = datetime.utcnow().strftime("%y%m%d%H%M%S")
        random_str = ''.join(random.choices(string.ascii_uppercase + string.digits, k=4))
        return f"{prefix}{timestamp}{random_str}"
    
    def calculate_net_amount(self):
        """Calculate net amount after fees"""
        if self.transaction_type in ['payment', 'payout']:
            self.net_amount = self.amount - (self.fee_amount or 0)
        else:
            self.net_amount = self.amount
        return self.net_amount