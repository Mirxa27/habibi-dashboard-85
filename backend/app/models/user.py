from typing import Optional, List

from sqlalchemy import Boolean, Column, String, ForeignKey, Table
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.db.base_class import Base


class User(Base):
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    first_name = Column(String, nullable=True)
    last_name = Column(String, nullable=True)
    phone_number = Column(String, nullable=True)
    profile_picture = Column(String, nullable=True)
    is_active = Column(Boolean(), default=True)
    is_superuser = Column(Boolean(), default=False)
    
    # Relationships
    properties = relationship("Property", back_populates="owner")
    bookings = relationship("Booking", back_populates="user")
    investments = relationship("Investment", back_populates="investor")
    
    # For property managers and staff
    managed_properties = relationship(
        "Property",
        secondary="property_managers",
        back_populates="managers"
    )


# Association table for property managers
property_managers = Table(
    "property_managers",
    Base.metadata,
    Column("user_id", UUID(as_uuid=True), ForeignKey("user.id"), primary_key=True),
    Column("property_id", UUID(as_uuid=True), ForeignKey("property.id"), primary_key=True),
)