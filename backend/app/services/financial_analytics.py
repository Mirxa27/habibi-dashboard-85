"""
Financial Analytics Service for generating reports and insights on property performance.
"""
import asyncio
import logging
import json
from datetime import datetime, timedelta, date
from typing import Dict, List, Optional, Any, Union, Tuple
from uuid import UUID

import pandas as pd
import numpy as np
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, or_, func, text
from fastapi import HTTPException

from app.core.config import settings
from app.models.property import Property
from app.models.booking import Booking, BookingStatus
from app.models.financial import Transaction, TransactionType, FinancialReport
from app.crud.property import get as get_property
from app.crud.booking import get as get_booking

logger = logging.getLogger(__name__)


class FinancialAnalytics:
    """
    Service for analyzing financial data and generating reports
    """
    
    def __init__(self, db: AsyncSession):
        self.db = db
    
    async def generate_financial_report(
        self,
        property_id: str,
        period: str,
        start_date: str,
        end_date: str,
    ) -> Dict[str, Any]:
        """
        Generate a financial report for a property
        
        Args:
            property_id: The ID of the property
            period: The reporting period (monthly, quarterly, yearly, custom)
            start_date: Start date in ISO format
            end_date: End date in ISO format
            
        Returns:
            Dict with financial report data
        """
        property_obj = await get_property(self.db, id=property_id)
        if not property_obj:
            raise HTTPException(status_code=404, detail="Property not found")
        
        # Get all transactions for the property in the date range
        query = select(Transaction).filter(
            Transaction.property_id == property_id,
            Transaction.date >= start_date,
            Transaction.date <= end_date
        )
        
        result = await self.db.execute(query)
        transactions = result.scalars().all()
        
        # Get all bookings for the property in the date range
        booking_query = select(Booking).filter(
            Booking.property_id == property_id,
            or_(
                and_(
                    Booking.check_in_date >= start_date,
                    Booking.check_in_date <= end_date
                ),
                and_(
                    Booking.check_out_date >= start_date,
                    Booking.check_out_date <= end_date
                )
            ),
            Booking.status != BookingStatus.CANCELLED
        )
        
        booking_result = await self.db.execute(booking_query)
        bookings = booking_result.scalars().all()
        
        # Calculate revenue and expenses
        total_revenue = sum(t.amount for t in transactions if t.is_income)
        total_expenses = sum(t.amount for t in transactions if not t.is_income)
        net_income = total_revenue - total_expenses
        
        # Calculate occupancy rate
        occupancy_rate = await self._calculate_occupancy_rate(
            property_id, start_date, end_date, bookings
        )
        
        # Calculate average daily rate
        total_booking_days = sum(
            (datetime.fromisoformat(b.check_out_date) - 
             datetime.fromisoformat(b.check_in_date)).days
            for b in bookings
        )
        
        average_daily_rate = 0
        if total_booking_days > 0:
            average_daily_rate = round(
                sum(b.total_price for b in bookings) / total_booking_days, 2
            )
        
        # Calculate RevPAR (Revenue Per Available Room)
        start = datetime.fromisoformat(start_date)
        end = datetime.fromisoformat(end_date)
        total_days = (end - start).days + 1
        
        revenue_per_available_room = 0
        if total_days > 0:
            revenue_per_available_room = round(total_revenue / total_days, 2)
        
        # Generate revenue and expense breakdowns
        revenue_breakdown = await self._generate_revenue_breakdown(transactions)
        expense_breakdown = await self._generate_expense_breakdown(transactions)
        
        # Calculate ROI metrics if property has investment information
        roi_metrics = await self._calculate_roi_metrics(
            property_obj, total_revenue, total_expenses, net_income, period
        )
        
        # Create or update report in database
        existing_report_query = select(FinancialReport).filter(
            FinancialReport.property_id == property_id,
            FinancialReport.period == period,
            FinancialReport.start_date == start_date,
            FinancialReport.end_date == end_date
        )
        
        existing_report_result = await self.db.execute(existing_report_query)
        existing_report = existing_report_result.scalars().first()
        
        if existing_report:
            # Update existing report
            for field, value in {
                "total_revenue": total_revenue,
                "total_expenses": total_expenses,
                "net_income": net_income,
                "occupancy_rate": occupancy_rate,
                "average_daily_rate": average_daily_rate,
                "revenue_per_available_room": revenue_per_available_room,
                "revenue_breakdown": revenue_breakdown,
                "expense_breakdown": expense_breakdown,
                "roi": roi_metrics.get("roi"),
                "cash_on_cash_return": roi_metrics.get("cash_on_cash_return"),
                "cap_rate": roi_metrics.get("cap_rate"),
            }.items():
                setattr(existing_report, field, value)
            
            report = existing_report
        else:
            # Create new report
            report = FinancialReport(
                property_id=property_id,
                period=period,
                start_date=start_date,
                end_date=end_date,
                total_revenue=total_revenue,
                total_expenses=total_expenses,
                net_income=net_income,
                occupancy_rate=occupancy_rate,
                average_daily_rate=average_daily_rate,
                revenue_per_available_room=revenue_per_available_room,
                revenue_breakdown=revenue_breakdown,
                expense_breakdown=expense_breakdown,
                roi=roi_metrics.get("roi"),
                cash_on_cash_return=roi_metrics.get("cash_on_cash_return"),
                cap_rate=roi_metrics.get("cap_rate"),
                is_final=True,
            )
            
            self.db.add(report)
        
        await self.db.commit()
        await self.db.refresh(report)
        
        # Return the report data
        return {
            "id": str(report.id),
            "property_id": str(property_id),
            "property_name": property_obj.name,
            "period": period,
            "start_date": start_date,
            "end_date": end_date,
            "total_revenue": total_revenue,
            "total_expenses": total_expenses,
            "net_income": net_income,
            "occupancy_rate": occupancy_rate,
            "average_daily_rate": average_daily_rate,
            "revenue_per_available_room": revenue_per_available_room,
            "revenue_breakdown": revenue_breakdown,
            "expense_breakdown": expense_breakdown,
            "roi": roi_metrics.get("roi"),
            "cash_on_cash_return": roi_metrics.get("cash_on_cash_return"),
            "cap_rate": roi_metrics.get("cap_rate"),
            "created_at": report.created_at.isoformat() if hasattr(report.created_at, 'isoformat') else report.created_at,
            "updated_at": report.updated_at.isoformat() if hasattr(report.updated_at, 'isoformat') else report.updated_at,
        }
    
    async def _calculate_occupancy_rate(
        self,
        property_id: str,
        start_date: str,
        end_date: str,
        bookings: List[Booking] = None,
    ) -> float:
        """Calculate occupancy rate for a property in a given date range"""
        if bookings is None:
            # Get bookings if not provided
            booking_query = select(Booking).filter(
                Booking.property_id == property_id,
                or_(
                    and_(
                        Booking.check_in_date >= start_date,
                        Booking.check_in_date <= end_date
                    ),
                    and_(
                        Booking.check_out_date >= start_date,
                        Booking.check_out_date <= end_date
                    )
                ),
                Booking.status != BookingStatus.CANCELLED
            )
            
            booking_result = await self.db.execute(booking_query)
            bookings = booking_result.scalars().all()
        
        # Calculate total days in the period
        start = datetime.fromisoformat(start_date)
        end = datetime.fromisoformat(end_date)
        total_days = (end - start).days + 1
        
        # Count the number of booked days
        booked_days = 0
        current_date = start
        
        while current_date <= end:
            date_str = current_date.isoformat()
            
            # Check if this date is booked in any booking
            for booking in bookings:
                booking_start = datetime.fromisoformat(booking.check_in_date)
                booking_end = datetime.fromisoformat(booking.check_out_date)
                
                if booking_start <= current_date < booking_end:
                    booked_days += 1
                    break
            
            current_date += timedelta(days=1)
        
        # Calculate occupancy rate
        occupancy_rate = 0
        if total_days > 0:
            occupancy_rate = round((booked_days / total_days) * 100, 1)
        
        return occupancy_rate
    
    async def _generate_revenue_breakdown(
        self,
        transactions: List[Transaction],
    ) -> Dict[str, Any]:
        """Generate a breakdown of revenue by source"""
        revenue_transactions = [t for t in transactions if t.is_income]
        
        # Group by transaction type
        breakdown_by_type = {}
        for transaction in revenue_transactions:
            transaction_type = transaction.transaction_type.value
            if transaction_type not in breakdown_by_type:
                breakdown_by_type[transaction_type] = 0
            
            breakdown_by_type[transaction_type] += transaction.amount
        
        # Group by channel if applicable
        breakdown_by_channel = {}
        for transaction in revenue_transactions:
            if transaction.booking_id:
                booking_query = select(Booking).filter(Booking.id == transaction.booking_id)
                booking_result = await self.db.execute(booking_query)
                booking = booking_result.scalars().first()
                
                if booking and booking.channel:
                    channel = booking.channel
                    if channel not in breakdown_by_channel:
                        breakdown_by_channel[channel] = 0
                    
                    breakdown_by_channel[channel] += transaction.amount
        
        return {
            "by_type": breakdown_by_type,
            "by_channel": breakdown_by_channel,
        }
    
    async def _generate_expense_breakdown(
        self,
        transactions: List[Transaction],
    ) -> Dict[str, Any]:
        """Generate a breakdown of expenses by category"""
        expense_transactions = [t for t in transactions if not t.is_income]
        
        # Group by transaction type
        breakdown_by_type = {}
        for transaction in expense_transactions:
            transaction_type = transaction.transaction_type.value
            if transaction_type not in breakdown_by_type:
                breakdown_by_type[transaction_type] = 0
            
            breakdown_by_type[transaction_type] += transaction.amount
        
        return {
            "by_type": breakdown_by_type,
        }
    
    async def _calculate_roi_metrics(
        self,
        property_obj: Property,
        total_revenue: float,
        total_expenses: float,
        net_income: float,
        period: str,
    ) -> Dict[str, Optional[float]]:
        """Calculate ROI metrics for a property"""
        # In production, retrieve property investment data from database
        # Mock implementation for development
        
        # These would normally come from the property investment details
        purchase_price = 300000  # Example purchase price
        annual_mortgage = 15000  # Example annual mortgage
        annual_taxes = 3000  # Example annual property taxes
        annual_insurance = 1200  # Example annual insurance
        closing_costs = 10000  # Example closing costs
        renovation_costs = 20000  # Example renovation costs
        
        # Calculate total investment
        total_investment = purchase_price + closing_costs + renovation_costs
        
        # Annualize numbers if period is not a year
        annualization_factor = 1
        if period == "monthly":
            annualization_factor = 12
        elif period == "quarterly":
            annualization_factor = 4
        
        annual_revenue = total_revenue * annualization_factor
        annual_expenses = total_expenses * annualization_factor
        annual_net_income = net_income * annualization_factor
        
        # Calculate ROI metrics
        roi = None
        cash_on_cash_return = None
        cap_rate = None
        
        if total_investment > 0:
            # ROI = Annual Net Income / Total Investment
            roi = round((annual_net_income / total_investment) * 100, 2)
            
            # Cash on Cash Return = Annual Net Income / (Down Payment + Closing Costs + Renovation)
            down_payment = purchase_price * 0.2  # Assuming 20% down payment
            cash_invested = down_payment + closing_costs + renovation_costs
            if cash_invested > 0:
                cash_on_cash_return = round((annual_net_income / cash_invested) * 100, 2)
            
            # Cap Rate = (Annual Net Income + Annual Mortgage) / Property Value
            cap_rate = round(((annual_net_income + annual_mortgage) / purchase_price) * 100, 2)
        
        return {
            "roi": roi,
            "cash_on_cash_return": cash_on_cash_return,
            "cap_rate": cap_rate,
        }
    
    async def get_financial_trends(
        self,
        property_ids: Optional[List[str]] = None,
        start_date: str = None,
        end_date: str = None,
        group_by: str = "month",
    ) -> Dict[str, Any]:
        """
        Get financial trends for properties over time
        
        Args:
            property_ids: List of property IDs to include (None for all)
            start_date: Start date in ISO format (defaults to 1 year ago)
            end_date: End date in ISO format (defaults to today)
            group_by: Time grouping (day, week, month, quarter, year)
            
        Returns:
            Dict with financial trend data
        """
        # Set default date range if not provided
        if not end_date:
            end_date = datetime.now().isoformat()
        
        if not start_date:
            # Default to 1 year ago
            start_date = (datetime.fromisoformat(end_date) - timedelta(days=365)).isoformat()
        
        # Build query for transactions
        query = select(Transaction)
        
        # Filter by property if specified
        if property_ids:
            query = query.filter(Transaction.property_id.in_(property_ids))
        
        # Filter by date range
        query = query.filter(
            Transaction.date >= start_date,
            Transaction.date <= end_date
        )
        
        result = await self.db.execute(query)
        transactions = result.scalars().all()
        
        # Convert to DataFrame for easier analysis
        data = []
        for t in transactions:
            data.append({
                "id": str(t.id),
                "date": t.date,
                "amount": t.amount,
                "is_income": t.is_income,
                "transaction_type": t.transaction_type.value,
                "property_id": str(t.property_id) if t.property_id else None,
                "booking_id": str(t.booking_id) if t.booking_id else None,
            })
        
        if not data:
            return {
                "revenue_trend": [],
                "expense_trend": [],
                "net_income_trend": [],
                "metrics": {
                    "total_revenue": 0,
                    "total_expenses": 0,
                    "net_income": 0,
                    "income_growth_rate": 0,
                    "expense_growth_rate": 0,
                }
            }
        
        df = pd.DataFrame(data)
        df["date"] = pd.to_datetime(df["date"])
        
        # Group by time period
        if group_by == "day":
            df["period"] = df["date"].dt.date
        elif group_by == "week":
            df["period"] = df["date"].dt.isocalendar().week.astype(str) + "-" + df["date"].dt.year.astype(str)
        elif group_by == "month":
            df["period"] = df["date"].dt.strftime("%Y-%m")
        elif group_by == "quarter":
            df["period"] = "Q" + df["date"].dt.quarter.astype(str) + "-" + df["date"].dt.year.astype(str)
        elif group_by == "year":
            df["period"] = df["date"].dt.year
        else:
            df["period"] = df["date"].dt.strftime("%Y-%m")  # Default to month
        
        # Calculate revenue, expenses, and net income by period
        revenue_df = df[df["is_income"] == True].groupby("period")["amount"].sum().reset_index()
        expense_df = df[df["is_income"] == False].groupby("period")["amount"].sum().reset_index()
        
        # Create full period range
        all_periods = pd.Series(revenue_df["period"].tolist() + expense_df["period"].tolist()).unique()
        all_periods = sorted(all_periods)
        
        revenue_trend = []
        for period in all_periods:
            revenue = revenue_df[revenue_df["period"] == period]["amount"].sum() if period in revenue_df["period"].values else 0
            revenue_trend.append({"period": period, "revenue": float(revenue)})
        
        expense_trend = []
        for period in all_periods:
            expense = expense_df[expense_df["period"] == period]["amount"].sum() if period in expense_df["period"].values else 0
            expense_trend.append({"period": period, "expenses": float(expense)})
        
        net_income_trend = []
        for period in all_periods:
            revenue = revenue_df[revenue_df["period"] == period]["amount"].sum() if period in revenue_df["period"].values else 0
            expense = expense_df[expense_df["period"] == period]["amount"].sum() if period in expense_df["period"].values else 0
            net_income = revenue - expense
            net_income_trend.append({"period": period, "net_income": float(net_income)})
        
        # Calculate metrics
        total_revenue = float(df[df["is_income"] == True]["amount"].sum())
        total_expenses = float(df[df["is_income"] == False]["amount"].sum())
        net_income = total_revenue - total_expenses
        
        # Calculate growth rates if enough data
        income_growth_rate = 0
        expense_growth_rate = 0
        
        if len(revenue_trend) >= 2:
            first_revenue = revenue_trend[0]["revenue"] or 1  # Avoid division by zero
            last_revenue = revenue_trend[-1]["revenue"]
            income_growth_rate = round(((last_revenue / first_revenue) - 1) * 100, 2)
        
        if len(expense_trend) >= 2:
            first_expense = expense_trend[0]["expenses"] or 1  # Avoid division by zero
            last_expense = expense_trend[-1]["expenses"]
            expense_growth_rate = round(((last_expense / first_expense) - 1) * 100, 2)
        
        return {
            "revenue_trend": revenue_trend,
            "expense_trend": expense_trend,
            "net_income_trend": net_income_trend,
            "metrics": {
                "total_revenue": total_revenue,
                "total_expenses": total_expenses,
                "net_income": net_income,
                "income_growth_rate": income_growth_rate,
                "expense_growth_rate": expense_growth_rate,
            }
        }
    
    async def get_property_comparison(
        self,
        property_ids: List[str],
        period: str = "last_30_days",
    ) -> Dict[str, Any]:
        """
        Compare performance metrics across multiple properties
        
        Args:
            property_ids: List of property IDs to compare
            period: Time period for comparison (last_30_days, last_90_days, 
                   last_365_days, year_to_date, custom)
            
        Returns:
            Dict with comparison data
        """
        # Determine date range based on period
        end_date = datetime.now().date().isoformat()
        
        if period == "last_30_days":
            start_date = (datetime.now().date() - timedelta(days=30)).isoformat()
        elif period == "last_90_days":
            start_date = (datetime.now().date() - timedelta(days=90)).isoformat()
        elif period == "last_365_days":
            start_date = (datetime.now().date() - timedelta(days=365)).isoformat()
        elif period == "year_to_date":
            start_date = datetime(datetime.now().year, 1, 1).date().isoformat()
        elif period == "custom":
            # Custom period would require start_date and end_date parameters
            # For this example, use last 30 days as default
            start_date = (datetime.now().date() - timedelta(days=30)).isoformat()
        else:
            start_date = (datetime.now().date() - timedelta(days=30)).isoformat()
        
        # Collect data for each property
        comparison_data = []
        
        for property_id in property_ids:
            try:
                property_obj = await get_property(self.db, id=property_id)
                if not property_obj:
                    continue
                
                # Generate or retrieve financial report
                financial_report = await self.generate_financial_report(
                    property_id=property_id,
                    period="custom",
                    start_date=start_date,
                    end_date=end_date,
                )
                
                # Calculate bookings metrics
                booking_query = select(Booking).filter(
                    Booking.property_id == property_id,
                    or_(
                        and_(
                            Booking.check_in_date >= start_date,
                            Booking.check_in_date <= end_date
                        ),
                        and_(
                            Booking.check_out_date >= start_date,
                            Booking.check_out_date <= end_date
                        )
                    ),
                    Booking.status != BookingStatus.CANCELLED
                )
                
                booking_result = await self.db.execute(booking_query)
                bookings = booking_result.scalars().all()
                
                total_bookings = len(bookings)
                
                # Add property data
                comparison_data.append({
                    "property_id": str(property_id),
                    "property_name": property_obj.name,
                    "total_revenue": financial_report["total_revenue"],
                    "total_expenses": financial_report["total_expenses"],
                    "net_income": financial_report["net_income"],
                    "occupancy_rate": financial_report["occupancy_rate"],
                    "average_daily_rate": financial_report["average_daily_rate"],
                    "revenue_per_available_room": financial_report["revenue_per_available_room"],
                    "roi": financial_report.get("roi"),
                    "total_bookings": total_bookings,
                })
            
            except Exception as e:
                logger.error(f"Error generating comparison data for property {property_id}: {str(e)}")
                # Skip this property and continue with others
                continue
        
        # Calculate averages
        if comparison_data:
            averages = {
                "total_revenue": sum(p["total_revenue"] for p in comparison_data) / len(comparison_data),
                "total_expenses": sum(p["total_expenses"] for p in comparison_data) / len(comparison_data),
                "net_income": sum(p["net_income"] for p in comparison_data) / len(comparison_data),
                "occupancy_rate": sum(p["occupancy_rate"] for p in comparison_data) / len(comparison_data),
                "average_daily_rate": sum(p["average_daily_rate"] for p in comparison_data) / len(comparison_data),
                "revenue_per_available_room": sum(p["revenue_per_available_room"] for p in comparison_data) / len(comparison_data),
                "roi": sum(p["roi"] for p in comparison_data if p["roi"] is not None) / sum(1 for p in comparison_data if p["roi"] is not None) if any(p["roi"] is not None for p in comparison_data) else None,
                "total_bookings": sum(p["total_bookings"] for p in comparison_data) / len(comparison_data),
            }
        else:
            averages = {
                "total_revenue": 0,
                "total_expenses": 0,
                "net_income": 0,
                "occupancy_rate": 0,
                "average_daily_rate": 0,
                "revenue_per_available_room": 0,
                "roi": None,
                "total_bookings": 0,
            }
        
        return {
            "period": period,
            "start_date": start_date,
            "end_date": end_date,
            "properties": comparison_data,
            "averages": averages,
        }
    
    async def calculate_roi_projections(
        self,
        property_id: str,
        years: int = 5,
        revenue_growth_rate: float = 3.0,  # 3% annual growth
        expense_growth_rate: float = 2.0,  # 2% annual growth
        property_appreciation_rate: float = 4.0,  # 4% annual appreciation
    ) -> Dict[str, Any]:
        """
        Calculate ROI projections for a property over several years
        
        Args:
            property_id: The ID of the property
            years: Number of years to project
            revenue_growth_rate: Annual revenue growth rate (percentage)
            expense_growth_rate: Annual expense growth rate (percentage)
            property_appreciation_rate: Annual property value appreciation rate (percentage)
            
        Returns:
            Dict with ROI projections
        """
        property_obj = await get_property(self.db, id=property_id)
        if not property_obj:
            raise HTTPException(status_code=404, detail="Property not found")
        
        # Get the latest financial report for the property
        query = select(FinancialReport).filter(
            FinancialReport.property_id == property_id
        ).order_by(FinancialReport.created_at.desc())
        
        result = await self.db.execute(query)
        latest_report = result.scalars().first()
        
        # If no report exists, generate one for the last year
        if not latest_report:
            end_date = datetime.now().date().isoformat()
            start_date = (datetime.now().date() - timedelta(days=365)).isoformat()
            
            latest_report = await self.generate_financial_report(
                property_id=property_id,
                period="yearly",
                start_date=start_date,
                end_date=end_date,
            )
        
        # Get base values for projections
        base_revenue = latest_report.total_revenue if hasattr(latest_report, 'total_revenue') else latest_report["total_revenue"]
        base_expenses = latest_report.total_expenses if hasattr(latest_report, 'total_expenses') else latest_report["total_expenses"]
        base_net_income = latest_report.net_income if hasattr(latest_report, 'net_income') else latest_report["net_income"]
        
        # These would normally come from the property investment details
        current_property_value = 300000  # Example property value
        purchase_price = 250000  # Example purchase price
        down_payment = 50000  # Example down payment (20%)
        annual_mortgage = 15000  # Example annual mortgage
        annual_taxes = 3000  # Example annual property taxes
        annual_insurance = 1200  # Example annual insurance
        closing_costs = 10000  # Example closing costs
        renovation_costs = 20000  # Example renovation costs
        
        initial_investment = down_payment + closing_costs + renovation_costs
        
        # Calculate projections
        projections = []
        
        for year in range(1, years + 1):
            # Calculate compounded growth
            projected_revenue = base_revenue * ((1 + (revenue_growth_rate / 100)) ** year)
            projected_expenses = base_expenses * ((1 + (expense_growth_rate / 100)) ** year)
            projected_net_income = projected_revenue - projected_expenses
            
            # Calculate property value appreciation
            projected_property_value = current_property_value * ((1 + (property_appreciation_rate / 100)) ** year)
            
            # Calculate equity (assuming mortgage is being paid down over time)
            # This is a simplified calculation; a real mortgage would have varying principal payments
            remaining_mortgage = (purchase_price - down_payment) * (1 - (year / 30))  # Assuming 30-year mortgage
            equity = projected_property_value - remaining_mortgage
            
            # Calculate ROI metrics
            cash_on_cash_return = (projected_net_income / initial_investment) * 100
            total_roi = ((projected_net_income * year + (equity - initial_investment)) / initial_investment) * 100
            annualized_roi = ((1 + (total_roi / 100)) ** (1 / year) - 1) * 100
            
            # Cap rate based on current value
            cap_rate = ((projected_net_income + annual_mortgage) / projected_property_value) * 100
            
            projections.append({
                "year": year,
                "revenue": round(projected_revenue, 2),
                "expenses": round(projected_expenses, 2),
                "net_income": round(projected_net_income, 2),
                "property_value": round(projected_property_value, 2),
                "equity": round(equity, 2),
                "cash_on_cash_return": round(cash_on_cash_return, 2),
                "total_roi": round(total_roi, 2),
                "annualized_roi": round(annualized_roi, 2),
                "cap_rate": round(cap_rate, 2),
            })
        
        return {
            "property_id": str(property_id),
            "property_name": property_obj.name,
            "initial_investment": initial_investment,
            "purchase_price": purchase_price,
            "current_property_value": current_property_value,
            "assumptions": {
                "revenue_growth_rate": revenue_growth_rate,
                "expense_growth_rate": expense_growth_rate,
                "property_appreciation_rate": property_appreciation_rate,
            },
            "projections": projections,
        }