from typing import Optional, List, Dict, Any
from uuid import UUID
from pydantic import BaseModel, confloat


# Shared properties
class OwnerBase(BaseModel):
    company_name: Optional[str] = None
    tax_id: Optional[str] = None
    primary_address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    country: Optional[str] = None
    zip_code: Optional[str] = None
    bank_details: Optional[Dict[str, Any]] = None
    preferred_communication: Optional[str] = None
    notification_preferences: Optional[Dict[str, Any]] = None
    documents: Optional[List[str]] = None
    notes: Optional[str] = None
    is_active: Optional[bool] = True
    has_signed_agreement: Optional[bool] = False
    agreement_date: Optional[str] = None
    payment_schedule: Optional[str] = None
    commission_rate: Optional[confloat(ge=0, le=100)] = None


# Properties to receive on owner creation
class OwnerCreate(OwnerBase):
    user_id: UUID


# Properties to receive on owner update
class OwnerUpdate(OwnerBase):
    pass


# Database properties
class OwnerInDBBase(OwnerBase):
    id: UUID
    user_id: UUID
    
    class Config:
        from_attributes = True


# Properties to return via API
class Owner(OwnerInDBBase):
    pass


# Owner with associated properties and financial data
class OwnerWithDetails(Owner):
    properties_count: int
    total_revenue: float
    pending_payments: float