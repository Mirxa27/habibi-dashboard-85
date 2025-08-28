from typing import Any, Dict, Optional, Union, List
from uuid import UUID
from datetime import datetime, timedelta, date

from sqlalchemy import select, func, and_, or_
from sqlalchemy.ext.asyncio import AsyncSession

from app.crud.base import CRUDBase
from app.models.investment import Investment, InvestmentStatus, InvestmentType
from app.schemas.investment import InvestmentCreate, InvestmentUpdate


class CRUDInvestment(CRUDBase[Investment, InvestmentCreate, InvestmentUpdate]):
    async def create_with_validation(
        self,
        db: AsyncSession,
        *,
        obj_in: InvestmentCreate,
        investor_id: UUID
    ) -> Investment:
        """Create an investment with validation."""
        create_data = obj_in.dict()
        create_data["investor_id"] = investor_id
        create_data["status"] = InvestmentStatus.PENDING
        
        # Validate ownership percentage for partial ownership
        if create_data.get("investment_type") == InvestmentType.PARTIAL_OWNERSHIP:
            property_id = create_data["property_id"]
            
            # Check existing ownership percentages
            existing_investments = await db.execute(
                select(func.sum(Investment.ownership_percentage))
                .where(
                    and_(
                        Investment.property_id == property_id,
                        Investment.investment_type == InvestmentType.PARTIAL_OWNERSHIP,
                        Investment.status.in_([InvestmentStatus.ACTIVE, InvestmentStatus.PENDING])
                    )
                )
            )
            
            total_existing = existing_investments.scalar() or 0
            new_percentage = create_data.get("ownership_percentage", 0)
            
            if total_existing + new_percentage > 100:
                raise ValueError(f"Total ownership cannot exceed 100%. Current: {total_existing}%")
        
        db_obj = Investment(**create_data)
        db.add(db_obj)
        await db.commit()
        await db.refresh(db_obj)
        return db_obj

    async def get_property_investments(
        self,
        db: AsyncSession,
        *,
        property_id: UUID,
        status: Optional[InvestmentStatus] = None,
        skip: int = 0,
        limit: int = 100
    ) -> List[Investment]:
        """Get investments for a specific property."""
        filters = {"property_id": property_id}
        if status:
            filters["status"] = status
        
        return await self.get_multi(
            db, skip=skip, limit=limit, filters=filters
        )

    async def get_investor_investments(
        self,
        db: AsyncSession,
        *,
        investor_id: UUID,
        status: Optional[InvestmentStatus] = None,
        skip: int = 0,
        limit: int = 100
    ) -> List[Investment]:
        """Get investments for a specific investor."""
        filters = {"investor_id": investor_id}
        if status:
            filters["status"] = status
        
        return await self.get_multi(
            db, skip=skip, limit=limit, filters=filters
        )

    async def approve_investment(
        self, db: AsyncSession, *, investment_id: UUID
    ) -> Optional[Investment]:
        """Approve a pending investment."""
        investment = await self.get(db, id=investment_id)
        if not investment or investment.status != InvestmentStatus.PENDING:
            return None
        
        # Validate ownership percentage again before approval
        if investment.investment_type == InvestmentType.PARTIAL_OWNERSHIP:
            existing_investments = await db.execute(
                select(func.sum(Investment.ownership_percentage))
                .where(
                    and_(
                        Investment.property_id == investment.property_id,
                        Investment.investment_type == InvestmentType.PARTIAL_OWNERSHIP,
                        Investment.status == InvestmentStatus.ACTIVE,
                        Investment.id != investment_id
                    )
                )
            )
            
            total_existing = existing_investments.scalar() or 0
            
            if total_existing + (investment.ownership_percentage or 0) > 100:
                raise ValueError("Cannot approve: would exceed 100% ownership")
        
        investment.status = InvestmentStatus.ACTIVE
        investment.updated_at = datetime.utcnow()
        db.add(investment)
        await db.commit()
        await db.refresh(investment)
        return investment

    async def close_investment(
        self,
        db: AsyncSession,
        *,
        investment_id: UUID,
        final_return: Optional[float] = None,
        notes: Optional[str] = None
    ) -> Optional[Investment]:
        """Close an investment."""
        investment = await self.get(db, id=investment_id)
        if not investment or investment.status != InvestmentStatus.ACTIVE:
            return None
        
        investment.status = InvestmentStatus.CLOSED
        if final_return is not None:
            investment.actual_return = final_return
        if notes:
            investment.notes = notes
        
        investment.updated_at = datetime.utcnow()
        db.add(investment)
        await db.commit()
        await db.refresh(investment)
        return investment

    async def calculate_investment_returns(
        self,
        db: AsyncSession,
        *,
        investment_id: UUID,
        current_property_value: Optional[float] = None
    ) -> Dict[str, Any]:
        """Calculate investment returns and performance metrics."""
        investment = await self.get(db, id=investment_id)
        if not investment:
            return {}
        
        # Calculate time invested
        start_date = datetime.fromisoformat(investment.start_date).date()
        if investment.end_date:
            end_date = datetime.fromisoformat(investment.end_date).date()
        else:
            end_date = date.today()
        
        days_invested = (end_date - start_date).days
        years_invested = days_invested / 365.25
        
        # Calculate returns based on investment type
        if investment.investment_type == InvestmentType.PARTIAL_OWNERSHIP:
            # For partial ownership, calculate based on property appreciation and rental income
            ownership_percentage = investment.ownership_percentage or 0
            
            # Get rental income for the period (from transactions)
            from app.crud.financial import transaction as transaction_crud
            
            property_income = await transaction_crud.get_income_summary(
                db,
                property_id=investment.property_id,
                date_from=investment.start_date,
                date_to=investment.end_date or date.today().isoformat()
            )
            
            total_rental_income = sum(property_income.values())
            investor_share_income = total_rental_income * (ownership_percentage / 100)
            
            # Property appreciation (if current value provided)
            property_appreciation = 0
            if current_property_value and ownership_percentage > 0:
                # Estimate initial property value from investment amount
                estimated_property_value = investment.amount / (ownership_percentage / 100)
                appreciation = current_property_value - estimated_property_value
                property_appreciation = appreciation * (ownership_percentage / 100)
            
            total_return = investor_share_income + property_appreciation
            
        elif investment.investment_type == InvestmentType.LOAN:
            # For loans, calculate based on interest payments
            expected_annual_return = investment.expected_return_rate or 0
            total_return = investment.amount * (expected_annual_return / 100) * years_invested
            
        else:
            # For other types, use actual return if available
            total_return = investment.actual_return or 0
        
        # Calculate ROI
        roi_percentage = (total_return / investment.amount * 100) if investment.amount > 0 else 0
        
        # Calculate annualized ROI
        annualized_roi = (roi_percentage / years_invested) if years_invested > 0 else 0
        
        return {
            "investment_amount": investment.amount,
            "days_invested": days_invested,
            "years_invested": round(years_invested, 2),
            "total_return": round(total_return, 2),
            "roi_percentage": round(roi_percentage, 2),
            "annualized_roi": round(annualized_roi, 2),
            "status": investment.status.value,
            "investment_type": investment.investment_type.value
        }

    async def get_investment_portfolio_summary(
        self,
        db: AsyncSession,
        *,
        investor_id: UUID
    ) -> Dict[str, Any]:
        """Get investment portfolio summary for an investor."""
        investments = await self.get_investor_investments(db, investor_id=investor_id)
        
        total_invested = sum(inv.amount for inv in investments)
        active_investments = [inv for inv in investments if inv.status == InvestmentStatus.ACTIVE]
        active_amount = sum(inv.amount for inv in active_investments)
        
        # Calculate total returns
        total_returns = 0
        for investment in investments:
            returns = await self.calculate_investment_returns(db, investment_id=investment.id)
            total_returns += returns.get("total_return", 0)
        
        # Investment distribution by type
        type_distribution = {}
        for investment in investments:
            inv_type = investment.investment_type.value
            if inv_type not in type_distribution:
                type_distribution[inv_type] = {"count": 0, "amount": 0}
            type_distribution[inv_type]["count"] += 1
            type_distribution[inv_type]["amount"] += investment.amount
        
        # Status distribution
        status_distribution = {}
        for investment in investments:
            status = investment.status.value
            if status not in status_distribution:
                status_distribution[status] = {"count": 0, "amount": 0}
            status_distribution[status]["count"] += 1
            status_distribution[status]["amount"] += investment.amount
        
        return {
            "total_investments": len(investments),
            "total_invested": total_invested,
            "active_investments": len(active_investments),
            "active_amount": active_amount,
            "total_returns": round(total_returns, 2),
            "overall_roi": round((total_returns / total_invested * 100) if total_invested > 0 else 0, 2),
            "type_distribution": type_distribution,
            "status_distribution": status_distribution
        }

    async def get_property_ownership_breakdown(
        self,
        db: AsyncSession,
        *,
        property_id: UUID
    ) -> Dict[str, Any]:
        """Get ownership breakdown for a property."""
        investments = await self.get_property_investments(
            db, property_id=property_id, status=InvestmentStatus.ACTIVE
        )
        
        ownership_breakdown = []
        total_ownership = 0
        
        for investment in investments:
            if investment.investment_type == InvestmentType.PARTIAL_OWNERSHIP:
                ownership_percentage = investment.ownership_percentage or 0
                total_ownership += ownership_percentage
                
                ownership_breakdown.append({
                    "investor_id": str(investment.investor_id),
                    "investment_id": str(investment.id),
                    "ownership_percentage": ownership_percentage,
                    "investment_amount": investment.amount,
                    "start_date": investment.start_date
                })
        
        return {
            "property_id": str(property_id),
            "total_ownership_allocated": total_ownership,
            "available_ownership": max(0, 100 - total_ownership),
            "ownership_breakdown": ownership_breakdown,
            "total_investors": len(ownership_breakdown)
        }

    async def get_investment_stats(self, db: AsyncSession) -> Dict[str, Any]:
        """Get investment statistics."""
        # Total investments
        total_investments = await db.execute(select(func.count(Investment.id)))
        
        # Total invested amount
        total_amount = await db.execute(select(func.sum(Investment.amount)))
        
        # Investments by status
        status_stats = await db.execute(
            select(Investment.status, func.count(Investment.id))
            .group_by(Investment.status)
        )
        
        # Investments by type
        type_stats = await db.execute(
            select(Investment.investment_type, func.count(Investment.id))
            .group_by(Investment.investment_type)
        )
        
        # Average investment amount
        avg_amount = await db.execute(select(func.avg(Investment.amount)))
        
        # Recent investments (last 30 days)
        thirty_days_ago = (date.today() - timedelta(days=30)).isoformat()
        recent_investments = await db.execute(
            select(func.count(Investment.id))
            .where(Investment.created_at >= thirty_days_ago)
        )
        
        return {
            "total_investments": total_investments.scalar(),
            "total_amount_invested": float(total_amount.scalar() or 0),
            "status_breakdown": dict(status_stats.all()),
            "type_breakdown": dict(type_stats.all()),
            "average_investment": float(avg_amount.scalar() or 0),
            "recent_investments": recent_investments.scalar()
        }


investment = CRUDInvestment(Investment)