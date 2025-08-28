from typing import Any, Dict, Optional, Union, List, Tuple
from uuid import UUID
from datetime import datetime, timedelta, date
from decimal import Decimal
import calendar

from sqlalchemy import select, func, and_, or_, text, extract
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.crud.base import CRUDBase
from app.models.financial import Transaction, FinancialReport, TransactionType
from app.models.booking import Booking, BookingStatus, PaymentStatus
from app.models.property import Property
from app.schemas.financial import TransactionCreate, TransactionUpdate, FinancialReportCreate


class CRUDTransaction(CRUDBase[Transaction, TransactionCreate, TransactionUpdate]):
    async def create_booking_payment(
        self,
        db: AsyncSession,
        *,
        booking_id: UUID,
        amount: float,
        payment_details: Optional[Dict[str, Any]] = None,
        reference: Optional[str] = None
    ) -> Transaction:
        """Create a transaction for booking payment."""
        transaction_data = {
            "amount": amount,
            "transaction_type": TransactionType.BOOKING_PAYMENT,
            "description": f"Booking payment for booking {booking_id}",
            "date": date.today().isoformat(),
            "is_income": True,
            "booking_id": booking_id,
            "reference": reference,
            "payment_details": payment_details
        }
        
        # Get booking to set property_id
        booking = await db.execute(select(Booking).where(Booking.id == booking_id))
        booking = booking.scalar_one_or_none()
        if booking:
            transaction_data["property_id"] = booking.property_id
        
        db_obj = Transaction(**transaction_data)
        db.add(db_obj)
        await db.commit()
        await db.refresh(db_obj)
        return db_obj

    async def create_expense(
        self,
        db: AsyncSession,
        *,
        property_id: Optional[UUID],
        transaction_type: TransactionType,
        amount: float,
        description: str,
        date_str: Optional[str] = None,
        reference: Optional[str] = None,
        payment_details: Optional[Dict[str, Any]] = None
    ) -> Transaction:
        """Create an expense transaction."""
        transaction_data = {
            "amount": abs(amount),  # Ensure positive amount
            "transaction_type": transaction_type,
            "description": description,
            "date": date_str or date.today().isoformat(),
            "is_income": False,
            "property_id": property_id,
            "reference": reference,
            "payment_details": payment_details
        }
        
        db_obj = Transaction(**transaction_data)
        db.add(db_obj)
        await db.commit()
        await db.refresh(db_obj)
        return db_obj

    async def get_property_transactions(
        self,
        db: AsyncSession,
        *,
        property_id: UUID,
        transaction_type: Optional[TransactionType] = None,
        is_income: Optional[bool] = None,
        date_from: Optional[str] = None,
        date_to: Optional[str] = None,
        skip: int = 0,
        limit: int = 100
    ) -> List[Transaction]:
        """Get transactions for a specific property with filters."""
        query = select(Transaction).where(Transaction.property_id == property_id)
        
        if transaction_type:
            query = query.where(Transaction.transaction_type == transaction_type)
        
        if is_income is not None:
            query = query.where(Transaction.is_income == is_income)
        
        if date_from:
            query = query.where(Transaction.date >= date_from)
        
        if date_to:
            query = query.where(Transaction.date <= date_to)
        
        query = query.order_by(Transaction.date.desc(), Transaction.created_at.desc())
        query = query.offset(skip).limit(limit)
        
        result = await db.execute(query)
        return result.scalars().all()

    async def get_income_summary(
        self,
        db: AsyncSession,
        *,
        property_id: Optional[UUID] = None,
        date_from: Optional[str] = None,
        date_to: Optional[str] = None
    ) -> Dict[str, float]:
        """Get income summary by type."""
        query = select(
            Transaction.transaction_type,
            func.sum(Transaction.amount).label('total')
        ).where(Transaction.is_income == True)
        
        if property_id:
            query = query.where(Transaction.property_id == property_id)
        
        if date_from:
            query = query.where(Transaction.date >= date_from)
        
        if date_to:
            query = query.where(Transaction.date <= date_to)
        
        query = query.group_by(Transaction.transaction_type)
        
        result = await db.execute(query)
        return {row.transaction_type.value: float(row.total) for row in result.all()}

    async def get_expense_summary(
        self,
        db: AsyncSession,
        *,
        property_id: Optional[UUID] = None,
        date_from: Optional[str] = None,
        date_to: Optional[str] = None
    ) -> Dict[str, float]:
        """Get expense summary by type."""
        query = select(
            Transaction.transaction_type,
            func.sum(Transaction.amount).label('total')
        ).where(Transaction.is_income == False)
        
        if property_id:
            query = query.where(Transaction.property_id == property_id)
        
        if date_from:
            query = query.where(Transaction.date >= date_from)
        
        if date_to:
            query = query.where(Transaction.date <= date_to)
        
        query = query.group_by(Transaction.transaction_type)
        
        result = await db.execute(query)
        return {row.transaction_type.value: float(row.total) for row in result.all()}

    async def get_monthly_cash_flow(
        self,
        db: AsyncSession,
        *,
        property_id: Optional[UUID] = None,
        year: int,
        month: int
    ) -> Dict[str, Any]:
        """Get monthly cash flow for a property."""
        # Get first and last day of month
        first_day = date(year, month, 1)
        if month == 12:
            last_day = date(year + 1, 1, 1) - timedelta(days=1)
        else:
            last_day = date(year, month + 1, 1) - timedelta(days=1)
        
        date_from = first_day.isoformat()
        date_to = last_day.isoformat()
        
        # Get income and expenses
        income_summary = await self.get_income_summary(
            db, property_id=property_id, date_from=date_from, date_to=date_to
        )
        expense_summary = await self.get_expense_summary(
            db, property_id=property_id, date_from=date_from, date_to=date_to
        )
        
        total_income = sum(income_summary.values())
        total_expenses = sum(expense_summary.values())
        net_income = total_income - total_expenses
        
        return {
            "year": year,
            "month": month,
            "month_name": calendar.month_name[month],
            "total_income": total_income,
            "total_expenses": total_expenses,
            "net_income": net_income,
            "income_breakdown": income_summary,
            "expense_breakdown": expense_summary
        }


class CRUDFinancialReport(CRUDBase[FinancialReport, FinancialReportCreate, dict]):
    async def generate_monthly_report(
        self,
        db: AsyncSession,
        *,
        property_id: Optional[UUID] = None,
        year: int,
        month: int,
        finalize: bool = False
    ) -> FinancialReport:
        """Generate or update monthly financial report."""
        # Check if report already exists
        existing_report = await db.execute(
            select(FinancialReport).where(
                and_(
                    FinancialReport.property_id == property_id,
                    FinancialReport.period == "Monthly",
                    extract('year', func.cast(FinancialReport.start_date, text('date'))) == year,
                    extract('month', func.cast(FinancialReport.start_date, text('date'))) == month
                )
            )
        )
        existing_report = existing_report.scalar_one_or_none()
        
        # Get date range
        first_day = date(year, month, 1)
        if month == 12:
            last_day = date(year + 1, 1, 1) - timedelta(days=1)
        else:
            last_day = date(year, month + 1, 1) - timedelta(days=1)
        
        date_from = first_day.isoformat()
        date_to = last_day.isoformat()
        
        # Calculate financial metrics
        report_data = await self._calculate_financial_metrics(
            db, property_id=property_id, date_from=date_from, date_to=date_to
        )
        
        # Calculate property-specific metrics if property_id is provided
        if property_id:
            property_metrics = await self._calculate_property_metrics(
                db, property_id=property_id, date_from=date_from, date_to=date_to
            )
            report_data.update(property_metrics)
        
        report_data.update({
            "property_id": property_id,
            "period": "Monthly",
            "start_date": date_from,
            "end_date": date_to,
            "is_final": finalize
        })
        
        if existing_report:
            # Update existing report
            for key, value in report_data.items():
                if hasattr(existing_report, key):
                    setattr(existing_report, key, value)
            existing_report.updated_at = datetime.utcnow()
            db.add(existing_report)
            await db.commit()
            await db.refresh(existing_report)
            return existing_report
        else:
            # Create new report
            db_obj = FinancialReport(**report_data)
            db.add(db_obj)
            await db.commit()
            await db.refresh(db_obj)
            return db_obj

    async def generate_yearly_report(
        self,
        db: AsyncSession,
        *,
        property_id: Optional[UUID] = None,
        year: int,
        finalize: bool = False
    ) -> FinancialReport:
        """Generate yearly financial report."""
        date_from = f"{year}-01-01"
        date_to = f"{year}-12-31"
        
        # Calculate financial metrics
        report_data = await self._calculate_financial_metrics(
            db, property_id=property_id, date_from=date_from, date_to=date_to
        )
        
        # Calculate property-specific metrics if property_id is provided
        if property_id:
            property_metrics = await self._calculate_property_metrics(
                db, property_id=property_id, date_from=date_from, date_to=date_to
            )
            report_data.update(property_metrics)
        
        report_data.update({
            "property_id": property_id,
            "period": "Yearly",
            "start_date": date_from,
            "end_date": date_to,
            "is_final": finalize
        })
        
        db_obj = FinancialReport(**report_data)
        db.add(db_obj)
        await db.commit()
        await db.refresh(db_obj)
        return db_obj

    async def _calculate_financial_metrics(
        self,
        db: AsyncSession,
        *,
        property_id: Optional[UUID] = None,
        date_from: str,
        date_to: str
    ) -> Dict[str, Any]:
        """Calculate basic financial metrics."""
        query_base = select(Transaction)
        
        if property_id:
            query_base = query_base.where(Transaction.property_id == property_id)
        
        query_base = query_base.where(
            and_(
                Transaction.date >= date_from,
                Transaction.date <= date_to
            )
        )
        
        # Calculate total revenue (income)
        revenue_query = query_base.where(Transaction.is_income == True)
        revenue_result = await db.execute(
            revenue_query.with_only_columns(func.sum(Transaction.amount))
        )
        total_revenue = float(revenue_result.scalar() or 0)
        
        # Calculate total expenses
        expense_query = query_base.where(Transaction.is_income == False)
        expense_result = await db.execute(
            expense_query.with_only_columns(func.sum(Transaction.amount))
        )
        total_expenses = float(expense_result.scalar() or 0)
        
        # Net income
        net_income = total_revenue - total_expenses
        
        # Revenue breakdown
        revenue_breakdown_query = select(
            Transaction.transaction_type,
            func.sum(Transaction.amount).label('total')
        ).where(
            and_(
                Transaction.is_income == True,
                Transaction.date >= date_from,
                Transaction.date <= date_to
            )
        )
        
        if property_id:
            revenue_breakdown_query = revenue_breakdown_query.where(
                Transaction.property_id == property_id
            )
        
        revenue_breakdown_query = revenue_breakdown_query.group_by(Transaction.transaction_type)
        revenue_breakdown_result = await db.execute(revenue_breakdown_query)
        revenue_breakdown = {
            row.transaction_type.value: float(row.total) 
            for row in revenue_breakdown_result.all()
        }
        
        # Expense breakdown
        expense_breakdown_query = select(
            Transaction.transaction_type,
            func.sum(Transaction.amount).label('total')
        ).where(
            and_(
                Transaction.is_income == False,
                Transaction.date >= date_from,
                Transaction.date <= date_to
            )
        )
        
        if property_id:
            expense_breakdown_query = expense_breakdown_query.where(
                Transaction.property_id == property_id
            )
        
        expense_breakdown_query = expense_breakdown_query.group_by(Transaction.transaction_type)
        expense_breakdown_result = await db.execute(expense_breakdown_query)
        expense_breakdown = {
            row.transaction_type.value: float(row.total) 
            for row in expense_breakdown_result.all()
        }
        
        return {
            "total_revenue": total_revenue,
            "total_expenses": total_expenses,
            "net_income": net_income,
            "revenue_breakdown": revenue_breakdown,
            "expense_breakdown": expense_breakdown
        }

    async def _calculate_property_metrics(
        self,
        db: AsyncSession,
        *,
        property_id: UUID,
        date_from: str,
        date_to: str
    ) -> Dict[str, Any]:
        """Calculate property-specific metrics like occupancy rate, ADR, etc."""
        # Get property details
        property_obj = await db.execute(
            select(Property).where(Property.id == property_id)
        )
        property_obj = property_obj.scalar_one_or_none()
        
        if not property_obj:
            return {}
        
        # Calculate date range in days
        start_date = datetime.fromisoformat(date_from).date()
        end_date = datetime.fromisoformat(date_to).date()
        total_days = (end_date - start_date).days + 1
        
        # Get confirmed/completed bookings in date range
        bookings_query = select(Booking).where(
            and_(
                Booking.property_id == property_id,
                Booking.status.in_([BookingStatus.CONFIRMED, BookingStatus.COMPLETED]),
                or_(
                    and_(
                        Booking.check_in_date <= date_to,
                        Booking.check_out_date > date_from
                    )
                )
            )
        )
        
        bookings_result = await db.execute(bookings_query)
        bookings = bookings_result.scalars().all()
        
        # Calculate occupied nights
        occupied_nights = 0
        total_booking_revenue = 0
        
        for booking in bookings:
            booking_start = max(
                datetime.fromisoformat(booking.check_in_date).date(),
                start_date
            )
            booking_end = min(
                datetime.fromisoformat(booking.check_out_date).date(),
                end_date + timedelta(days=1)  # Include end date
            )
            
            if booking_start < booking_end:
                nights = (booking_end - booking_start).days
                occupied_nights += nights
                
                # Calculate proportional revenue for this period
                booking_total_nights = (
                    datetime.fromisoformat(booking.check_out_date).date() -
                    datetime.fromisoformat(booking.check_in_date).date()
                ).days
                
                if booking_total_nights > 0:
                    proportional_revenue = (nights / booking_total_nights) * booking.total_price
                    total_booking_revenue += proportional_revenue
        
        # Calculate metrics
        occupancy_rate = (occupied_nights / total_days * 100) if total_days > 0 else 0
        
        # Average Daily Rate (ADR)
        adr = total_booking_revenue / occupied_nights if occupied_nights > 0 else 0
        
        # Revenue Per Available Room (RevPAR)
        revpar = total_booking_revenue / total_days if total_days > 0 else 0
        
        # ROI calculation (simplified - annual ROI extrapolated from period)
        property_value = property_obj.base_price * 365 * 10  # Rough estimate
        period_days = total_days
        annual_net_income = 0  # Will be set by caller
        
        return {
            "occupancy_rate": round(occupancy_rate, 2),
            "average_daily_rate": round(adr, 2),
            "revenue_per_available_room": round(revpar, 2),
            "occupied_nights": occupied_nights,
            "total_nights_available": total_days
        }

    async def calculate_roi_metrics(
        self,
        db: AsyncSession,
        *,
        property_id: UUID,
        annual_net_income: float,
        property_purchase_price: Optional[float] = None,
        annual_cash_invested: Optional[float] = None
    ) -> Dict[str, float]:
        """Calculate ROI metrics for a property."""
        # Get property details
        property_obj = await db.execute(
            select(Property).where(Property.id == property_id)
        )
        property_obj = property_obj.scalar_one_or_none()
        
        if not property_obj:
            return {}
        
        # Use provided values or estimate
        purchase_price = property_purchase_price or (property_obj.base_price * 365 * 10)  # Rough estimate
        cash_invested = annual_cash_invested or (purchase_price * 0.2)  # Assume 20% down payment
        
        # Calculate ROI
        roi = (annual_net_income / purchase_price * 100) if purchase_price > 0 else 0
        
        # Calculate Cash-on-Cash Return
        cash_on_cash_return = (annual_net_income / cash_invested * 100) if cash_invested > 0 else 0
        
        # Calculate Cap Rate (simplified)
        cap_rate = (annual_net_income / purchase_price * 100) if purchase_price > 0 else 0
        
        return {
            "roi": round(roi, 2),
            "cash_on_cash_return": round(cash_on_cash_return, 2),
            "cap_rate": round(cap_rate, 2)
        }

    async def get_property_performance_trends(
        self,
        db: AsyncSession,
        *,
        property_id: UUID,
        months: int = 12
    ) -> List[Dict[str, Any]]:
        """Get property performance trends over time."""
        trends = []
        current_date = date.today()
        
        for i in range(months):
            # Calculate month and year
            month_date = current_date.replace(day=1) - timedelta(days=i * 30)
            year = month_date.year
            month = month_date.month
            
            # Generate monthly report data
            first_day = date(year, month, 1)
            if month == 12:
                last_day = date(year + 1, 1, 1) - timedelta(days=1)
            else:
                last_day = date(year, month + 1, 1) - timedelta(days=1)
            
            date_from = first_day.isoformat()
            date_to = last_day.isoformat()
            
            # Get financial metrics
            metrics = await self._calculate_financial_metrics(
                db, property_id=property_id, date_from=date_from, date_to=date_to
            )
            
            # Get property metrics
            property_metrics = await self._calculate_property_metrics(
                db, property_id=property_id, date_from=date_from, date_to=date_to
            )
            
            trends.append({
                "year": year,
                "month": month,
                "month_name": calendar.month_name[month],
                "total_revenue": metrics["total_revenue"],
                "total_expenses": metrics["total_expenses"],
                "net_income": metrics["net_income"],
                "occupancy_rate": property_metrics.get("occupancy_rate", 0),
                "adr": property_metrics.get("average_daily_rate", 0),
                "revpar": property_metrics.get("revenue_per_available_room", 0)
            })
        
        return list(reversed(trends))  # Most recent first


transaction = CRUDTransaction(Transaction)
financial_report = CRUDFinancialReport(FinancialReport)