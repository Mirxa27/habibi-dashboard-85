from typing import Optional, List
from datetime import date, time
from decimal import Decimal

from sqlalchemy import Column, String, Float, Integer, Boolean, ForeignKey, Date, Text, DECIMAL, Time, JSON
from sqlalchemy.dialects.postgresql import UUID, ARRAY
from sqlalchemy.orm import relationship

from app.db.base_class import Base


class Property(Base):
    __tablename__ = "properties"
    
    # Basic Information
    owner_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"))
    title = Column(String(255), nullable=False)
    description = Column(Text)
    property_type = Column(String(50), nullable=False)  # apartment, villa, office, retail, warehouse
    status = Column(String(50), default="draft")  # draft, active, inactive, sold, rented
    
    # Location
    address_line1 = Column(String(255))
    address_line2 = Column(String(255))
    city = Column(String(100), index=True)
    state_province = Column(String(100))
    postal_code = Column(String(20))
    country = Column(String(100))
    latitude = Column(DECIMAL(10, 8))
    longitude = Column(DECIMAL(11, 8))
    
    # Property Details
    size_sqft = Column(DECIMAL(10, 2))
    bedrooms = Column(Integer)
    bathrooms = Column(DECIMAL(3, 1))
    parking_spaces = Column(Integer)
    year_built = Column(Integer)
    
    # Pricing
    price = Column(DECIMAL(15, 2), index=True)
    rental_price = Column(DECIMAL(10, 2))
    currency = Column(String(3), default="USD")
    
    # Features and Policies
    is_featured = Column(Boolean, default=False)
    is_available = Column(Boolean, default=True)
    available_from = Column(Date)
    minimum_lease_term = Column(Integer)  # in months
    maximum_occupancy = Column(Integer)
    pet_policy = Column(String(50))
    smoking_allowed = Column(Boolean, default=False)
    
    # JSON fields for flexible data
    utilities_included = Column(JSON, default=list)
    property_features = Column(JSON, default=list)
    nearby_amenities = Column(JSON, default=list)
    
    # Rules and Policies
    house_rules = Column(Text)
    cancellation_policy = Column(Text)
    check_in_time = Column(Time)
    check_out_time = Column(Time)
    
    # Fees
    security_deposit = Column(DECIMAL(10, 2))
    cleaning_fee = Column(DECIMAL(10, 2))
    service_fee_percentage = Column(DECIMAL(5, 2))
    tax_percentage = Column(DECIMAL(5, 2))
    
    # Media
    virtual_tour_url = Column(Text)
    floor_plan_url = Column(Text)
    
    # Ratings and Analytics
    energy_rating = Column(String(10))
    total_views = Column(Integer, default=0)
    average_rating = Column(DECIMAL(3, 2))
    total_reviews = Column(Integer, default=0)
    
    # SEO
    seo_title = Column(String(255))
    seo_description = Column(Text)
    seo_keywords = Column(ARRAY(String))
    
    # Metadata
    metadata = Column(JSON, default=dict)
    
    # Relationships
    owner = relationship("User", back_populates="properties", foreign_keys=[owner_id])
    bookings = relationship("Booking", back_populates="property", cascade="all, delete-orphan")
    investments = relationship("Investment", back_populates="property", cascade="all, delete-orphan")
    amenities = relationship("PropertyAmenity", back_populates="property", cascade="all, delete-orphan")
    images = relationship("PropertyImage", back_populates="property", cascade="all, delete-orphan")
    maintenance_requests = relationship("MaintenanceRequest", back_populates="property", cascade="all, delete-orphan")
    transactions = relationship("Transaction", back_populates="property")
    documents = relationship("Document", back_populates="property")
    managers = relationship(
        "User",
        secondary="property_managers",
        back_populates="managed_properties"
    )
    
    def calculate_total_price(self, nights: int, guests: int = 1) -> dict:
        """Calculate total price for booking"""
        base_total = float(self.rental_price or 0) * nights
        cleaning = float(self.cleaning_fee or 0)
        service = base_total * float(self.service_fee_percentage or 0) / 100
        taxes = (base_total + service) * float(self.tax_percentage or 0) / 100
        
        return {
            "base_price": base_total,
            "cleaning_fee": cleaning,
            "service_fee": service,
            "taxes": taxes,
            "total": base_total + cleaning + service + taxes,
            "currency": self.currency
        }


class PropertyAmenity(Base):
    __tablename__ = "property_amenities"
    
    property_id = Column(UUID(as_uuid=True), ForeignKey("properties.id", ondelete="CASCADE"))
    category = Column(String(50))  # kitchen, bathroom, entertainment, security, outdoor
    name = Column(String(100), nullable=False)
    description = Column(Text)
    icon = Column(String(50))
    is_premium = Column(Boolean, default=False)
    
    # Relationships
    property = relationship("Property", back_populates="amenities")


class PropertyImage(Base):
    __tablename__ = "property_images"
    
    property_id = Column(UUID(as_uuid=True), ForeignKey("properties.id", ondelete="CASCADE"))
    image_url = Column(Text, nullable=False)
    thumbnail_url = Column(Text)
    caption = Column(String(255))
    image_type = Column(String(50))  # main, bedroom, bathroom, kitchen, exterior, amenity
    display_order = Column(Integer, default=0)
    is_primary = Column(Boolean, default=False)
    width = Column(Integer)
    height = Column(Integer)
    size_bytes = Column(Integer)
    
    # Relationships
    property = relationship("Property", back_populates="images")