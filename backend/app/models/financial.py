from enum import Enum
from sqlalchemy import Column, String, ForeignKey, Float, Integer, Text, Boolean, Enum as SQLEnum, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.db.base_class import Base


class TransactionType(str, Enum):
    BOOKING_PAYMENT = "booking_payment"
    REFUND = "refund"
    MAINTENANCE = "maintenance"
    CLEANING = "cleaning"
    SUPPLIES = "supplies"
    TAXES = "taxes"
    UTILITIES = "utilities"
    INSURANCE = "insurance"
    MORTGAGE = "mortgage"
    COMMISSION = "commission"
    OTHER = "other"


class Transaction(Base):
    amount = Column(Float, nullable=False)
    transaction_type = Column(SQLEnum(TransactionType), nullable=False)
    description = Column(Text, nullable=True)
    date = Column(String, nullable=False)  # ISO format date
    reference = Column(String, nullable=True)
    
    # For income/expense tracking
    is_income = Column(Boolean, default=True)
    
    # Relationships - each transaction can be linked to different entities
    property_id = Column(UUID(as_uuid=True), ForeignKey("property.id"), nullable=True)
    property = relationship("Property", back_populates="transactions")
    
    booking_id = Column(UUID(as_uuid=True), ForeignKey("booking.id"), nullable=True)
    booking = relationship("Booking", back_populates="transactions")
    
    # For investment-related transactions
    investment_id = Column(UUID(as_uuid=True), ForeignKey("investment.id"), nullable=True)
    investment = relationship("Investment", back_populates="transactions")
    
    # For tracking external references (e.g., payment processor IDs)
    external_id = Column(String, nullable=True)
    payment_details = Column(JSON, nullable=True)


class FinancialReport(Base):
    property_id = Column(UUID(as_uuid=True), ForeignKey("property.id"), nullable=True)
    property = relationship("Property", back_populates="reports")
    
    period = Column(String, nullable=False)  # Monthly, Quarterly, Yearly, Custom
    start_date = Column(String, nullable=False)  # ISO format date
    end_date = Column(String, nullable=False)  # ISO format date
    
    # Summary data
    total_revenue = Column(Float, nullable=False, default=0)
    total_expenses = Column(Float, nullable=False, default=0)
    net_income = Column(Float, nullable=False, default=0)
    
    # Metrics
    occupancy_rate = Column(Float, nullable=True)
    average_daily_rate = Column(Float, nullable=True)
    revenue_per_available_room = Column(Float, nullable=True)
    
    # Detailed breakdown stored as JSON
    revenue_breakdown = Column(JSON, nullable=True)
    expense_breakdown = Column(JSON, nullable=True)
    
    # ROI calculations
    roi = Column(Float, nullable=True)
    cash_on_cash_return = Column(Float, nullable=True)
    cap_rate = Column(Float, nullable=True)
    
    # Report status
    is_final = Column(Boolean, default=False)
    notes = Column(Text, nullable=True)