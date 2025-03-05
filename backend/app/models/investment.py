from enum import Enum
from sqlalchemy import Column, String, ForeignKey, Float, Integer, Text, Boolean, JSON, Enum as SQLEnum
from sqlalchemy.dialects.postgresql import UUID, ARRAY
from sqlalchemy.orm import relationship

from app.db.base_class import Base


class InvestmentStatus(str, Enum):
    ACTIVE = "active"
    PENDING = "pending"
    CLOSED = "closed"
    CANCELLED = "cancelled"


class InvestmentType(str, Enum):
    FULL_OWNERSHIP = "full_ownership"
    PARTIAL_OWNERSHIP = "partial_ownership"
    LOAN = "loan"
    EQUITY = "equity"
    OTHER = "other"


class Investment(Base):
    # Investment details
    property_id = Column(UUID(as_uuid=True), ForeignKey("property.id"), nullable=False)
    property = relationship("Property", back_populates="investments")
    
    investor_id = Column(UUID(as_uuid=True), ForeignKey("user.id"), nullable=False)
    investor = relationship("User", back_populates="investments")
    
    investment_type = Column(SQLEnum(InvestmentType), nullable=False)
    status = Column(SQLEnum(InvestmentStatus), nullable=False, default=InvestmentStatus.PENDING)
    
    # Financial details
    amount = Column(Float, nullable=False)
    ownership_percentage = Column(Float, nullable=True)  # For partial ownership
    expected_return_rate = Column(Float, nullable=True)  # Annual percentage
    
    # Timeline
    start_date = Column(String, nullable=False)  # ISO format date
    end_date = Column(String, nullable=True)  # ISO format date (for fixed-term investments)
    
    # Terms and agreements
    terms = Column(Text, nullable=True)
    payment_schedule = Column(String, nullable=True)  # Monthly, Quarterly, Annually
    documents = Column(ARRAY(String), nullable=True)  # Paths to documents
    
    # Performance tracking
    actual_return = Column(Float, nullable=True)
    roi = Column(Float, nullable=True)
    
    # Notes and custom data
    notes = Column(Text, nullable=True)
    custom_data = Column(JSON, nullable=True)
    
    # Relationships
    transactions = relationship("Transaction", back_populates="investment")