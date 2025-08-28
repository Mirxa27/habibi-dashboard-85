from typing import Any, Dict, Optional, Union, List
from uuid import UUID
from datetime import datetime, timedelta

from sqlalchemy import select, func, and_, or_, text
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.crud.base import CRUDBase
from app.models.property import Property, UnavailableDate
from app.models.user import User, property_managers
from app.schemas.property import PropertyCreate, PropertyUpdate


class CRUDProperty(CRUDBase[Property, PropertyCreate, PropertyUpdate]):
    async def create_with_owner(
        self, db: AsyncSession, *, obj_in: PropertyCreate, owner_id: UUID
    ) -> Property:
        """Create a property with owner."""
        create_data = obj_in.dict()
        create_data["owner_id"] = owner_id
        
        db_obj = Property(**create_data)
        db.add(db_obj)
        await db.commit()
        await db.refresh(db_obj)
        return db_obj

    async def get_by_owner(
        self, 
        db: AsyncSession, 
        *, 
        owner_id: UUID,
        skip: int = 0,
        limit: int = 100
    ) -> List[Property]:
        """Get properties by owner."""
        return await self.get_multi_by_field(
            db, field="owner_id", value=owner_id, skip=skip, limit=limit
        )

    async def get_managed_properties(
        self, 
        db: AsyncSession, 
        *, 
        manager_id: UUID,
        skip: int = 0,
        limit: int = 100
    ) -> List[Property]:
        """Get properties managed by a user."""
        stmt = (
            select(Property)
            .join(property_managers)
            .where(property_managers.c.user_id == manager_id)
            .offset(skip)
            .limit(limit)
        )
        result = await db.execute(stmt)
        return result.scalars().all()

    async def add_manager(
        self, db: AsyncSession, *, property_id: UUID, manager_id: UUID
    ) -> bool:
        """Add a manager to a property."""
        try:
            stmt = property_managers.insert().values(
                property_id=property_id, user_id=manager_id
            )
            await db.execute(stmt)
            await db.commit()
            return True
        except Exception:
            await db.rollback()
            return False

    async def remove_manager(
        self, db: AsyncSession, *, property_id: UUID, manager_id: UUID
    ) -> bool:
        """Remove a manager from a property."""
        try:
            stmt = property_managers.delete().where(
                and_(
                    property_managers.c.property_id == property_id,
                    property_managers.c.user_id == manager_id
                )
            )
            await db.execute(stmt)
            await db.commit()
            return True
        except Exception:
            await db.rollback()
            return False

    async def get_property_managers(
        self, db: AsyncSession, *, property_id: UUID
    ) -> List[User]:
        """Get all managers for a property."""
        stmt = (
            select(User)
            .join(property_managers)
            .where(property_managers.c.property_id == property_id)
        )
        result = await db.execute(stmt)
        return result.scalars().all()

    async def search_properties(
        self,
        db: AsyncSession,
        *,
        search_term: str,
        city: Optional[str] = None,
        property_type: Optional[str] = None,
        min_price: Optional[float] = None,
        max_price: Optional[float] = None,
        bedrooms: Optional[int] = None,
        max_guests: Optional[int] = None,
        amenities: Optional[List[str]] = None,
        is_active: bool = True,
        skip: int = 0,
        limit: int = 100
    ) -> List[Property]:
        """Advanced property search with multiple filters."""
        query = select(Property).where(Property.is_active == is_active)
        
        # Text search
        if search_term:
            search_conditions = or_(
                Property.name.ilike(f"%{search_term}%"),
                Property.description.ilike(f"%{search_term}%"),
                Property.address.ilike(f"%{search_term}%"),
                Property.city.ilike(f"%{search_term}%")
            )
            query = query.where(search_conditions)
        
        # Location filter
        if city:
            query = query.where(Property.city.ilike(f"%{city}%"))
        
        # Property type filter
        if property_type:
            query = query.where(Property.property_type == property_type)
        
        # Price range filter
        if min_price is not None:
            query = query.where(Property.base_price >= min_price)
        if max_price is not None:
            query = query.where(Property.base_price <= max_price)
        
        # Bedroom filter
        if bedrooms is not None:
            query = query.where(Property.bedrooms >= bedrooms)
        
        # Guest capacity filter
        if max_guests is not None:
            query = query.where(Property.max_guests >= max_guests)
        
        # Amenities filter
        if amenities:
            for amenity in amenities:
                query = query.where(Property.amenities.contains([amenity]))
        
        # Apply pagination and ordering
        query = query.order_by(Property.is_featured.desc(), Property.created_at.desc())
        query = query.offset(skip).limit(limit)
        
        result = await db.execute(query)
        return result.scalars().all()

    async def get_featured_properties(
        self, db: AsyncSession, *, limit: int = 10
    ) -> List[Property]:
        """Get featured properties."""
        return await self.get_multi(
            db, 
            limit=limit, 
            filters={"is_featured": True, "is_active": True},
            order_by="created_at",
            order_desc=True
        )

    async def get_properties_by_type(
        self, 
        db: AsyncSession, 
        *, 
        property_type: str,
        skip: int = 0,
        limit: int = 100
    ) -> List[Property]:
        """Get properties by type."""
        return await self.get_multi(
            db,
            skip=skip,
            limit=limit,
            filters={"property_type": property_type, "is_active": True}
        )

    async def get_properties_in_city(
        self, 
        db: AsyncSession, 
        *, 
        city: str,
        skip: int = 0,
        limit: int = 100
    ) -> List[Property]:
        """Get properties in a specific city."""
        return await self.get_multi(
            db,
            skip=skip,
            limit=limit,
            filters={"city": city, "is_active": True}
        )

    async def update_property_stats(
        self, db: AsyncSession, *, property_id: UUID, stats: Dict[str, Any]
    ) -> Optional[Property]:
        """Update property statistics."""
        property_obj = await self.get(db, id=property_id)
        if not property_obj:
            return None
        
        # Update any stats fields that exist in the model
        for key, value in stats.items():
            if hasattr(property_obj, key):
                setattr(property_obj, key, value)
        
        property_obj.updated_at = datetime.utcnow()
        db.add(property_obj)
        await db.commit()
        await db.refresh(property_obj)
        return property_obj

    async def toggle_featured(
        self, db: AsyncSession, *, property_id: UUID
    ) -> Optional[Property]:
        """Toggle featured status of a property."""
        property_obj = await self.get(db, id=property_id)
        if not property_obj:
            return None
        
        property_obj.is_featured = not property_obj.is_featured
        property_obj.updated_at = datetime.utcnow()
        db.add(property_obj)
        await db.commit()
        await db.refresh(property_obj)
        return property_obj

    async def get_property_stats(self, db: AsyncSession) -> Dict[str, Any]:
        """Get property statistics."""
        total_properties = await db.execute(select(func.count(Property.id)))
        active_properties = await db.execute(
            select(func.count(Property.id)).where(Property.is_active == True)
        )
        featured_properties = await db.execute(
            select(func.count(Property.id)).where(Property.is_featured == True)
        )
        
        # Properties by type
        property_types = await db.execute(
            select(Property.property_type, func.count(Property.id))
            .where(Property.is_active == True)
            .group_by(Property.property_type)
        )
        
        # Average price
        avg_price = await db.execute(
            select(func.avg(Property.base_price))
            .where(Property.is_active == True)
        )
        
        # Properties created in last 30 days
        thirty_days_ago = datetime.utcnow() - timedelta(days=30)
        recent_properties = await db.execute(
            select(func.count(Property.id)).where(Property.created_at >= thirty_days_ago)
        )
        
        return {
            "total_properties": total_properties.scalar(),
            "active_properties": active_properties.scalar(),
            "featured_properties": featured_properties.scalar(),
            "property_types": dict(property_types.all()),
            "average_price": float(avg_price.scalar() or 0),
            "recent_properties": recent_properties.scalar(),
        }

    async def bulk_update_status(
        self, 
        db: AsyncSession, 
        *, 
        property_ids: List[UUID], 
        is_active: bool
    ) -> List[Property]:
        """Bulk update property status."""
        properties = []
        for property_id in property_ids:
            property_obj = await self.get(db, id=property_id)
            if property_obj:
                property_obj.is_active = is_active
                property_obj.updated_at = datetime.utcnow()
                db.add(property_obj)
                properties.append(property_obj)
        
        await db.commit()
        for property_obj in properties:
            await db.refresh(property_obj)
        
        return properties


# Unavailable dates CRUD
class CRUDUnavailableDate(CRUDBase[UnavailableDate, dict, dict]):
    async def create_unavailable_period(
        self,
        db: AsyncSession,
        *,
        property_id: UUID,
        date_from: str,
        date_to: str,
        reason: Optional[str] = None
    ) -> UnavailableDate:
        """Create an unavailable date period."""
        db_obj = UnavailableDate(
            property_id=property_id,
            date_from=date_from,
            date_to=date_to,
            reason=reason
        )
        db.add(db_obj)
        await db.commit()
        await db.refresh(db_obj)
        return db_obj

    async def get_property_unavailable_dates(
        self, db: AsyncSession, *, property_id: UUID
    ) -> List[UnavailableDate]:
        """Get all unavailable dates for a property."""
        return await self.get_multi_by_field(db, field="property_id", value=property_id)

    async def remove_unavailable_period(
        self, db: AsyncSession, *, unavailable_id: UUID
    ) -> bool:
        """Remove an unavailable date period."""
        unavailable = await self.get(db, id=unavailable_id)
        if unavailable:
            await db.delete(unavailable)
            await db.commit()
            return True
        return False

    async def check_availability(
        self,
        db: AsyncSession,
        *,
        property_id: UUID,
        date_from: str,
        date_to: str
    ) -> bool:
        """Check if property is available for given date range."""
        stmt = select(UnavailableDate).where(
            and_(
                UnavailableDate.property_id == property_id,
                or_(
                    and_(
                        UnavailableDate.date_from <= date_from,
                        UnavailableDate.date_to >= date_from
                    ),
                    and_(
                        UnavailableDate.date_from <= date_to,
                        UnavailableDate.date_to >= date_to
                    ),
                    and_(
                        UnavailableDate.date_from >= date_from,
                        UnavailableDate.date_to <= date_to
                    )
                )
            )
        )
        
        result = await db.execute(stmt)
        conflicts = result.scalars().all()
        return len(conflicts) == 0


property = CRUDProperty(Property)
unavailable_date = CRUDUnavailableDate(UnavailableDate)