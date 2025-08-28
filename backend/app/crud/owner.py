from typing import Any, Dict, Optional, Union, List
from uuid import UUID
from datetime import datetime, timedelta

from sqlalchemy import select, func, and_, or_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.crud.base import CRUDBase
from app.models.owner import Owner
from app.models.user import User
from app.models.property import Property
from app.schemas.owner import OwnerCreate, OwnerUpdate


class CRUDOwner(CRUDBase[Owner, OwnerCreate, OwnerUpdate]):
    async def create_from_user(
        self,
        db: AsyncSession,
        *,
        user_id: UUID,
        obj_in: OwnerCreate
    ) -> Owner:
        """Create owner profile from existing user."""
        # Check if owner profile already exists
        existing = await self.get_by_user_id(db, user_id=user_id)
        if existing:
            raise ValueError("Owner profile already exists for this user")
        
        create_data = obj_in.dict()
        create_data["user_id"] = user_id
        
        db_obj = Owner(**create_data)
        db.add(db_obj)
        await db.commit()
        await db.refresh(db_obj)
        return db_obj

    async def get_by_user_id(
        self, db: AsyncSession, *, user_id: UUID
    ) -> Optional[Owner]:
        """Get owner by user ID."""
        return await self.get_by_field(db, field="user_id", value=user_id)

    async def get_with_user(
        self, db: AsyncSession, *, owner_id: UUID
    ) -> Optional[tuple[Owner, User]]:
        """Get owner with user details."""
        result = await db.execute(
            select(Owner, User)
            .join(User, Owner.user_id == User.id)
            .where(Owner.id == owner_id)
        )
        return result.first()

    async def get_owner_properties(
        self,
        db: AsyncSession,
        *,
        owner_id: UUID,
        include_inactive: bool = False
    ) -> List[Property]:
        """Get all properties owned by this owner."""
        owner = await self.get(db, id=owner_id)
        if not owner:
            return []
        
        query = select(Property).where(Property.owner_id == owner.user_id)
        
        if not include_inactive:
            query = query.where(Property.is_active == True)
        
        result = await db.execute(query)
        return result.scalars().all()

    async def get_owner_financial_summary(
        self,
        db: AsyncSession,
        *,
        owner_id: UUID,
        year: Optional[int] = None,
        month: Optional[int] = None
    ) -> Dict[str, Any]:
        """Get financial summary for an owner."""
        from app.crud.financial import transaction as transaction_crud
        from app.crud.booking import booking as booking_crud
        
        owner = await self.get(db, id=owner_id)
        if not owner:
            return {}
        
        # Get owner's properties
        properties = await self.get_owner_properties(db, owner_id=owner_id)
        property_ids = [prop.id for prop in properties]
        
        if not property_ids:
            return {
                "total_properties": 0,
                "total_revenue": 0,
                "total_expenses": 0,
                "net_income": 0,
                "properties": []
            }
        
        # Set date range
        if year and month:
            from datetime import date
            import calendar
            first_day = date(year, month, 1)
            if month == 12:
                last_day = date(year + 1, 1, 1) - timedelta(days=1)
            else:
                last_day = date(year, month + 1, 1) - timedelta(days=1)
            date_from = first_day.isoformat()
            date_to = last_day.isoformat()
        elif year:
            date_from = f"{year}-01-01"
            date_to = f"{year}-12-31"
        else:
            # Current year
            current_year = datetime.now().year
            date_from = f"{current_year}-01-01"
            date_to = f"{current_year}-12-31"
        
        # Aggregate financial data across all properties
        total_revenue = 0
        total_expenses = 0
        property_summaries = []
        
        for property_obj in properties:
            # Get income for this property
            income_summary = await transaction_crud.get_income_summary(
                db,
                property_id=property_obj.id,
                date_from=date_from,
                date_to=date_to
            )
            
            # Get expenses for this property
            expense_summary = await transaction_crud.get_expense_summary(
                db,
                property_id=property_obj.id,
                date_from=date_from,
                date_to=date_to
            )
            
            property_revenue = sum(income_summary.values())
            property_expenses = sum(expense_summary.values())
            property_net = property_revenue - property_expenses
            
            total_revenue += property_revenue
            total_expenses += property_expenses
            
            # Get booking stats for this property
            confirmed_bookings = await booking_crud.get_property_bookings(
                db,
                property_id=property_obj.id,
                status=None,  # All statuses
                date_from=date_from,
                date_to=date_to
            )
            
            property_summaries.append({
                "property_id": str(property_obj.id),
                "property_name": property_obj.name,
                "property_type": property_obj.property_type,
                "city": property_obj.city,
                "revenue": property_revenue,
                "expenses": property_expenses,
                "net_income": property_net,
                "total_bookings": len(confirmed_bookings),
                "income_breakdown": income_summary,
                "expense_breakdown": expense_summary
            })
        
        net_income = total_revenue - total_expenses
        
        return {
            "owner_id": str(owner_id),
            "total_properties": len(properties),
            "total_revenue": round(total_revenue, 2),
            "total_expenses": round(total_expenses, 2),
            "net_income": round(net_income, 2),
            "period": {
                "from": date_from,
                "to": date_to
            },
            "properties": property_summaries
        }

    async def update_commission_rate(
        self,
        db: AsyncSession,
        *,
        owner_id: UUID,
        commission_rate: float
    ) -> Optional[Owner]:
        """Update owner's commission rate."""
        if not 0 <= commission_rate <= 100:
            raise ValueError("Commission rate must be between 0 and 100")
        
        owner = await self.get(db, id=owner_id)
        if not owner:
            return None
        
        owner.commission_rate = commission_rate
        owner.updated_at = datetime.utcnow()
        db.add(owner)
        await db.commit()
        await db.refresh(owner)
        return owner

    async def sign_agreement(
        self,
        db: AsyncSession,
        *,
        owner_id: UUID,
        agreement_date: Optional[str] = None
    ) -> Optional[Owner]:
        """Mark owner agreement as signed."""
        owner = await self.get(db, id=owner_id)
        if not owner:
            return None
        
        owner.has_signed_agreement = True
        owner.agreement_date = agreement_date or datetime.now().date().isoformat()
        owner.updated_at = datetime.utcnow()
        db.add(owner)
        await db.commit()
        await db.refresh(owner)
        return owner

    async def update_bank_details(
        self,
        db: AsyncSession,
        *,
        owner_id: UUID,
        bank_details: Dict[str, Any]
    ) -> Optional[Owner]:
        """Update owner's bank details securely."""
        owner = await self.get(db, id=owner_id)
        if not owner:
            return None
        
        # In a real implementation, you'd encrypt sensitive data
        # For now, we'll just store it as JSON
        owner.bank_details = bank_details
        owner.updated_at = datetime.utcnow()
        db.add(owner)
        await db.commit()
        await db.refresh(owner)
        return owner

    async def update_notification_preferences(
        self,
        db: AsyncSession,
        *,
        owner_id: UUID,
        preferences: Dict[str, Any]
    ) -> Optional[Owner]:
        """Update owner's notification preferences."""
        owner = await self.get(db, id=owner_id)
        if not owner:
            return None
        
        owner.notification_preferences = preferences
        owner.updated_at = datetime.utcnow()
        db.add(owner)
        await db.commit()
        await db.refresh(owner)
        return owner

    async def get_owner_stats(self, db: AsyncSession) -> Dict[str, Any]:
        """Get owner statistics."""
        # Total owners
        total_owners = await db.execute(select(func.count(Owner.id)))
        
        # Active owners
        active_owners = await db.execute(
            select(func.count(Owner.id)).where(Owner.is_active == True)
        )
        
        # Owners with signed agreements
        signed_agreements = await db.execute(
            select(func.count(Owner.id)).where(Owner.has_signed_agreement == True)
        )
        
        # Owners by payment schedule
        payment_schedules = await db.execute(
            select(Owner.payment_schedule, func.count(Owner.id))
            .group_by(Owner.payment_schedule)
        )
        
        # Average commission rate
        avg_commission = await db.execute(
            select(func.avg(Owner.commission_rate))
            .where(Owner.commission_rate.isnot(None))
        )
        
        # Recent owners (last 30 days)
        thirty_days_ago = datetime.utcnow() - timedelta(days=30)
        recent_owners = await db.execute(
            select(func.count(Owner.id))
            .where(Owner.created_at >= thirty_days_ago)
        )
        
        return {
            "total_owners": total_owners.scalar(),
            "active_owners": active_owners.scalar(),
            "signed_agreements": signed_agreements.scalar(),
            "payment_schedule_breakdown": dict(payment_schedules.all()),
            "average_commission_rate": float(avg_commission.scalar() or 0),
            "recent_owners": recent_owners.scalar()
        }

    async def get_owners_needing_attention(
        self, db: AsyncSession
    ) -> Dict[str, List[Dict[str, Any]]]:
        """Get owners that need attention (unsigned agreements, missing details, etc.)."""
        # Owners without signed agreements
        unsigned_query = select(Owner, User).join(User).where(
            and_(
                Owner.has_signed_agreement == False,
                Owner.is_active == True
            )
        )
        unsigned_result = await db.execute(unsigned_query)
        unsigned_owners = [
            {
                "owner_id": str(owner.id),
                "user_name": f"{user.first_name} {user.last_name}".strip(),
                "email": user.email,
                "created_at": owner.created_at.isoformat()
            }
            for owner, user in unsigned_result.all()
        ]
        
        # Owners without bank details
        no_bank_query = select(Owner, User).join(User).where(
            and_(
                Owner.bank_details.is_(None),
                Owner.is_active == True
            )
        )
        no_bank_result = await db.execute(no_bank_query)
        no_bank_owners = [
            {
                "owner_id": str(owner.id),
                "user_name": f"{user.first_name} {user.last_name}".strip(),
                "email": user.email,
                "created_at": owner.created_at.isoformat()
            }
            for owner, user in no_bank_result.all()
        ]
        
        # Owners without commission rate set
        no_commission_query = select(Owner, User).join(User).where(
            and_(
                Owner.commission_rate.is_(None),
                Owner.is_active == True
            )
        )
        no_commission_result = await db.execute(no_commission_query)
        no_commission_owners = [
            {
                "owner_id": str(owner.id),
                "user_name": f"{user.first_name} {user.last_name}".strip(),
                "email": user.email,
                "created_at": owner.created_at.isoformat()
            }
            for owner, user in no_commission_result.all()
        ]
        
        return {
            "unsigned_agreements": unsigned_owners,
            "missing_bank_details": no_bank_owners,
            "missing_commission_rates": no_commission_owners
        }


owner = CRUDOwner(Owner)