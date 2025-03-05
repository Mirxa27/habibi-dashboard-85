from typing import List, Optional
from sqlalchemy import Boolean, Column, String, ForeignKey, Integer, Float, Text, Table, JSON
from sqlalchemy.dialects.postgresql import UUID, ARRAY
from sqlalchemy.orm import relationship

from app.db.base_class import Base


class Property(Base):
    name = Column(String, nullable=False, index=True)
    description = Column(Text, nullable=True)
    address = Column(String, nullable=False)
    city = Column(String, nullable=False)
    state = Column(String, nullable=False)
    country = Column(String, nullable=False)
    zip_code = Column(String, nullable=False)
    property_type = Column(String, nullable=False)  # Apartment, House, Villa, etc.
    bedrooms = Column(Integer, nullable=False)
    bathrooms = Column(Integer, nullable=False)
    max_guests = Column(Integer, nullable=False, default=1)
    size_sqft = Column(Float, nullable=True)
    
    # Owner info
    owner_id = Column(UUID(as_uuid=True), ForeignKey("user.id"), nullable=False)
    owner = relationship("User", back_populates="properties")
    
    # Property managers (for staff who can manage the property)
    managers = relationship(
        "User",
        secondary="property_managers", 
        back_populates="managed_properties"
    )
    
    # Property details
    amenities = Column(ARRAY(String), nullable=True)
    images = Column(ARRAY(String), nullable=True)
    main_image = Column(String, nullable=True)
    
    # Pricing and availability
    base_price = Column(Float, nullable=False)
    cleaning_fee = Column(Float, nullable=True, default=0)
    security_deposit = Column(Float, nullable=True, default=0)
    min_nights = Column(Integer, nullable=False, default=1)
    max_nights = Column(Integer, nullable=True)
    
    # Property status
    is_active = Column(Boolean, default=True)
    is_featured = Column(Boolean, default=False)
    
    # Channel management
    external_ids = Column(JSON, nullable=True)  # {airbnb: "id1", booking: "id2"}
    
    # Relationships
    bookings = relationship("Booking", back_populates="property")
    transactions = relationship("Transaction", back_populates="property")
    reports = relationship("FinancialReport", back_populates="property")
    investments = relationship("Investment", back_populates="property")
    
    # For availability calendar - this can be optimized with a specialized system
    # but for simplicity we keep it here
    unavailable_dates = relationship("UnavailableDate", back_populates="property")


class UnavailableDate(Base):
    property_id = Column(UUID(as_uuid=True), ForeignKey("property.id"), nullable=False)
    date_from = Column(String, nullable=False)  # ISO format date
    date_to = Column(String, nullable=False)  # ISO format date
    reason = Column(String, nullable=True)  # Booking, Maintenance, etc.
    
    property = relationship("Property", back_populates="unavailable_dates")