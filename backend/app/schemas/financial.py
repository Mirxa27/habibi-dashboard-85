from typing import Optional, Dict, Any, List
from uuid import UUID
from pydantic import BaseModel, confloat

from app.models.financial import TransactionType


# Transaction schemas
class TransactionBase(BaseModel):
    amount: Optional[confloat(ge=0)] = None
    transaction_type: Optional[TransactionType] = None
    description: Optional[str] = None
    date: Optional[str] = None
    reference: Optional[str] = None
    is_income: Optional[bool] = True
    property_id: Optional[UUID] = None
    booking_id: Optional[UUID] = None
    investment_id: Optional[UUID] = None
    external_id: Optional[str] = None
    payment_details: Optional[Dict[str, Any]] = None


class TransactionCreate(TransactionBase):
    amount: confloat(ge=0)
    transaction_type: TransactionType
    date: str


class TransactionUpdate(TransactionBase):
    pass


class TransactionInDBBase(TransactionBase):
    id: UUID
    
    class Config:
        from_attributes = True


class Transaction(TransactionInDBBase):
    pass


# Financial report schemas
class FinancialReportBase(BaseModel):
    property_id: Optional[UUID] = None
    period: Optional[str] = None
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    total_revenue: Optional[confloat(ge=0)] = 0
    total_expenses: Optional[confloat(ge=0)] = 0
    net_income: Optional[float] = 0
    occupancy_rate: Optional[confloat(ge=0, le=100)] = None
    average_daily_rate: Optional[confloat(ge=0)] = None
    revenue_per_available_room: Optional[confloat(ge=0)] = None
    revenue_breakdown: Optional[Dict[str, Any]] = None
    expense_breakdown: Optional[Dict[str, Any]] = None
    roi: Optional[float] = None
    cash_on_cash_return: Optional[float] = None
    cap_rate: Optional[float] = None
    is_final: Optional[bool] = False
    notes: Optional[str] = None


class FinancialReportCreate(FinancialReportBase):
    property_id: UUID
    period: str
    start_date: str
    end_date: str


class FinancialReportUpdate(FinancialReportBase):
    pass


class FinancialReportInDBBase(FinancialReportBase):
    id: UUID
    
    class Config:
        from_attributes = True


class FinancialReport(FinancialReportInDBBase):
    pass


# For financial analytics and dashboards
class FinancialAnalyticsParams(BaseModel):
    property_ids: Optional[List[UUID]] = None
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    group_by: Optional[str] = "month"  # day, week, month, quarter, year


class FinancialAnalyticsResponse(BaseModel):
    data: Dict[str, Any]
    metrics: Dict[str, float]


# App configuration schema for admin settings
class AppConfig(BaseModel):
    key: str
    data: Dict[str, Any]