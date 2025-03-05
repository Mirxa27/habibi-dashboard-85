from sqlalchemy import Column, String, ForeignKey, Float, Integer, Text, Boolean, JSON
from sqlalchemy.dialects.postgresql import UUID, ARRAY
from sqlalchemy.orm import relationship

from app.db.base_class import Base


class Owner(Base):
    # Basic info
    user_id = Column(UUID(as_uuid=True), ForeignKey("user.id"), nullable=False, unique=True)
    company_name = Column(String, nullable=True)
    tax_id = Column(String, nullable=True)
    
    # Contact info
    primary_address = Column(String, nullable=True)
    city = Column(String, nullable=True)
    state = Column(String, nullable=True)
    country = Column(String, nullable=True)
    zip_code = Column(String, nullable=True)
    
    # Banking info - stored securely
    bank_details = Column(JSON, nullable=True)
    
    # Communication preferences
    preferred_communication = Column(String, nullable=True)  # Email, SMS, WhatsApp, etc.
    notification_preferences = Column(JSON, nullable=True)
    
    # Additional documents and notes
    documents = Column(ARRAY(String), nullable=True)  # Paths to documents
    notes = Column(Text, nullable=True)
    
    # Owner status
    is_active = Column(Boolean, default=True)
    
    # Agreements
    has_signed_agreement = Column(Boolean, default=False)
    agreement_date = Column(String, nullable=True)  # ISO format date
    
    # Accounting
    payment_schedule = Column(String, nullable=True)  # Monthly, Quarterly, etc.
    commission_rate = Column(Float, nullable=True)
    
    # Relationships are handled through the User model which is linked to properties