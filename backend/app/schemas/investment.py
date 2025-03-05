from typing import Optional, List, Dict, Any
from uuid import UUID
from pydantic import BaseModel, confloat

from app.models.investment import InvestmentStatus, InvestmentType


# Shared properties
class InvestmentBase(BaseModel):
    investment_type: Optional[InvestmentType] = None
    status: Optional[InvestmentStatus] = None
    amount: Optional[confloat(ge=0)] = None
    ownership_percentage: Optional[confloat(ge=0, le=100)] = None
    expected_return_rate: Optional[confloat(ge=0)] = None
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    terms: Optional[str] = None
    payment_schedule: Optional[str] = None
    documents: Optional[List[str]] = None
    actual_return: Optional[float] = None
    roi: Optional[float] = None
    notes: Optional[str] = None
    custom_data: Optional[Dict[str, Any]] = None


# Properties to receive on investment creation
class InvestmentCreate(InvestmentBase):
    property_id: UUID
    investor_id: UUID
    investment_type: InvestmentType
    amount: confloat(ge=0)
    start_date: str


# Properties to receive on investment update
class InvestmentUpdate(InvestmentBase):
    pass


# Database properties
class InvestmentInDBBase(InvestmentBase):
    id: UUID
    property_id: UUID
    investor_id: UUID
    
    class Config:
        from_attributes = True


# Properties to return via API
class Investment(InvestmentInDBBase):
    pass


# Investment with additional property and investor details
class InvestmentWithDetails(Investment):
    property_name: str
    property_address: str
    investor_name: str
    investor_email: str
    current_value: float
    current_roi: float