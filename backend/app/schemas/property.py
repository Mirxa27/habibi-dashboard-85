from typing import Optional, List, Dict, Any
from uuid import UUID
from pydantic import BaseModel, Field, conint, confloat


# Shared properties
class PropertyBase(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    country: Optional[str] = None
    zip_code: Optional[str] = None
    property_type: Optional[str] = None
    bedrooms: Optional[conint(ge=0)] = None
    bathrooms: Optional[confloat(ge=0)] = None
    max_guests: Optional[conint(ge=1)] = 1
    size_sqft: Optional[confloat(ge=0)] = None
    amenities: Optional[List[str]] = None
    images: Optional[List[str]] = None
    main_image: Optional[str] = None
    base_price: Optional[confloat(ge=0)] = None
    cleaning_fee: Optional[confloat(ge=0)] = 0
    security_deposit: Optional[confloat(ge=0)] = 0
    min_nights: Optional[conint(ge=1)] = 1
    max_nights: Optional[conint(ge=1)] = None
    is_active: Optional[bool] = True
    is_featured: Optional[bool] = False
    external_ids: Optional[Dict[str, str]] = None


# Properties to receive on property creation
class PropertyCreate(PropertyBase):
    name: str
    address: str
    city: str
    state: str
    country: str
    zip_code: str
    property_type: str
    bedrooms: conint(ge=0)
    bathrooms: confloat(ge=0)
    base_price: confloat(ge=0)


# Properties to receive on property update
class PropertyUpdate(PropertyBase):
    pass


# Database properties
class PropertyInDBBase(PropertyBase):
    id: UUID
    owner_id: UUID
    
    class Config:
        from_attributes = True


# Properties returned to clients
class Property(PropertyInDBBase):
    pass


# Additional properties stored in DB
class PropertyInDB(PropertyInDBBase):
    pass


# For availability dates
class UnavailableDateBase(BaseModel):
    date_from: str
    date_to: str
    reason: Optional[str] = None


class UnavailableDateCreate(UnavailableDateBase):
    property_id: UUID


class UnavailableDateUpdate(UnavailableDateBase):
    pass


class UnavailableDateInDBBase(UnavailableDateBase):
    id: UUID
    property_id: UUID
    
    class Config:
        from_attributes = True


class UnavailableDate(UnavailableDateInDBBase):
    pass


# For property search/filtering
class PropertyFilter(BaseModel):
    city: Optional[str] = None
    state: Optional[str] = None
    country: Optional[str] = None
    property_type: Optional[str] = None
    min_bedrooms: Optional[int] = None
    min_bathrooms: Optional[float] = None
    min_guests: Optional[int] = None
    max_price: Optional[float] = None
    min_price: Optional[float] = None
    amenities: Optional[List[str]] = None
    available_from: Optional[str] = None
    available_to: Optional[str] = None