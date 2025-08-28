from typing import Any, Dict, Generic, List, Optional, Type, TypeVar, Union
import uuid
from datetime import datetime

from fastapi.encoders import jsonable_encoder
from pydantic import BaseModel
from sqlalchemy import select, func, and_, or_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.db.base_class import Base

ModelType = TypeVar("ModelType", bound=Base)
CreateSchemaType = TypeVar("CreateSchemaType", bound=BaseModel)
UpdateSchemaType = TypeVar("UpdateSchemaType", bound=BaseModel)


class CRUDBase(Generic[ModelType, CreateSchemaType, UpdateSchemaType]):
    def __init__(self, model: Type[ModelType]):
        """
        CRUD object with default methods to Create, Read, Update, Delete (CRUD).
        
        **Parameters**
        
        * `model`: A SQLAlchemy model class
        * `schema`: A Pydantic model (schema) class
        """
        self.model = model

    async def get(self, db: AsyncSession, id: uuid.UUID) -> Optional[ModelType]:
        """Get a single record by ID."""
        result = await db.execute(select(self.model).where(self.model.id == id))
        return result.scalar_one_or_none()

    async def get_multi(
        self, 
        db: AsyncSession, 
        *, 
        skip: int = 0, 
        limit: int = 100,
        order_by: Optional[str] = None,
        order_desc: bool = False,
        filters: Optional[Dict[str, Any]] = None
    ) -> List[ModelType]:
        """Get multiple records with pagination and filtering."""
        query = select(self.model)
        
        # Apply filters
        if filters:
            for key, value in filters.items():
                if hasattr(self.model, key) and value is not None:
                    column = getattr(self.model, key)
                    if isinstance(value, list):
                        query = query.where(column.in_(value))
                    elif isinstance(value, str) and key.endswith('_like'):
                        # For text search
                        actual_key = key.replace('_like', '')
                        if hasattr(self.model, actual_key):
                            actual_column = getattr(self.model, actual_key)
                            query = query.where(actual_column.ilike(f"%{value}%"))
                    else:
                        query = query.where(column == value)
        
        # Apply ordering
        if order_by and hasattr(self.model, order_by):
            column = getattr(self.model, order_by)
            if order_desc:
                column = column.desc()
            query = query.order_by(column)
        else:
            # Default ordering by created_at descending
            if hasattr(self.model, 'created_at'):
                query = query.order_by(self.model.created_at.desc())
        
        # Apply pagination
        query = query.offset(skip).limit(limit)
        
        result = await db.execute(query)
        return result.scalars().all()

    async def count(
        self, 
        db: AsyncSession, 
        *, 
        filters: Optional[Dict[str, Any]] = None
    ) -> int:
        """Count records with optional filtering."""
        query = select(func.count(self.model.id))
        
        # Apply filters
        if filters:
            for key, value in filters.items():
                if hasattr(self.model, key) and value is not None:
                    column = getattr(self.model, key)
                    if isinstance(value, list):
                        query = query.where(column.in_(value))
                    elif isinstance(value, str) and key.endswith('_like'):
                        # For text search
                        actual_key = key.replace('_like', '')
                        if hasattr(self.model, actual_key):
                            actual_column = getattr(self.model, actual_key)
                            query = query.where(actual_column.ilike(f"%{value}%"))
                    else:
                        query = query.where(column == value)
        
        result = await db.execute(query)
        return result.scalar()

    async def create(self, db: AsyncSession, *, obj_in: CreateSchemaType) -> ModelType:
        """Create a new record."""
        obj_in_data = jsonable_encoder(obj_in)
        db_obj = self.model(**obj_in_data)
        db.add(db_obj)
        await db.commit()
        await db.refresh(db_obj)
        return db_obj

    async def update(
        self,
        db: AsyncSession,
        *,
        db_obj: ModelType,
        obj_in: Union[UpdateSchemaType, Dict[str, Any]]
    ) -> ModelType:
        """Update an existing record."""
        obj_data = jsonable_encoder(db_obj)
        if isinstance(obj_in, dict):
            update_data = obj_in
        else:
            update_data = obj_in.dict(exclude_unset=True)
        
        for field in obj_data:
            if field in update_data:
                setattr(db_obj, field, update_data[field])
        
        # Set updated_at if exists
        if hasattr(db_obj, 'updated_at'):
            setattr(db_obj, 'updated_at', datetime.utcnow())
        
        db.add(db_obj)
        await db.commit()
        await db.refresh(db_obj)
        return db_obj

    async def remove(self, db: AsyncSession, *, id: uuid.UUID) -> Optional[ModelType]:
        """Delete a record by ID."""
        obj = await self.get(db, id=id)
        if obj:
            await db.delete(obj)
            await db.commit()
        return obj

    async def soft_delete(self, db: AsyncSession, *, id: uuid.UUID) -> Optional[ModelType]:
        """Soft delete a record by setting is_active to False."""
        obj = await self.get(db, id=id)
        if obj and hasattr(obj, 'is_active'):
            obj.is_active = False
            if hasattr(obj, 'updated_at'):
                obj.updated_at = datetime.utcnow()
            db.add(obj)
            await db.commit()
            await db.refresh(obj)
        return obj

    async def activate(self, db: AsyncSession, *, id: uuid.UUID) -> Optional[ModelType]:
        """Activate a record by setting is_active to True."""
        obj = await self.get(db, id=id)
        if obj and hasattr(obj, 'is_active'):
            obj.is_active = True
            if hasattr(obj, 'updated_at'):
                obj.updated_at = datetime.utcnow()
            db.add(obj)
            await db.commit()
            await db.refresh(obj)
        return obj

    async def get_by_field(
        self, 
        db: AsyncSession, 
        *, 
        field: str, 
        value: Any
    ) -> Optional[ModelType]:
        """Get a record by a specific field value."""
        if not hasattr(self.model, field):
            return None
        
        column = getattr(self.model, field)
        result = await db.execute(select(self.model).where(column == value))
        return result.scalar_one_or_none()

    async def get_multi_by_field(
        self, 
        db: AsyncSession, 
        *, 
        field: str, 
        value: Any,
        skip: int = 0,
        limit: int = 100
    ) -> List[ModelType]:
        """Get multiple records by a specific field value."""
        if not hasattr(self.model, field):
            return []
        
        column = getattr(self.model, field)
        query = select(self.model).where(column == value)
        
        # Default ordering by created_at if exists
        if hasattr(self.model, 'created_at'):
            query = query.order_by(self.model.created_at.desc())
        
        query = query.offset(skip).limit(limit)
        result = await db.execute(query)
        return result.scalars().all()

    async def search(
        self,
        db: AsyncSession,
        *,
        search_term: str,
        search_fields: List[str],
        skip: int = 0,
        limit: int = 100
    ) -> List[ModelType]:
        """Search records across multiple text fields."""
        if not search_term or not search_fields:
            return []
        
        # Build search conditions
        conditions = []
        for field in search_fields:
            if hasattr(self.model, field):
                column = getattr(self.model, field)
                conditions.append(column.ilike(f"%{search_term}%"))
        
        if not conditions:
            return []
        
        query = select(self.model).where(or_(*conditions))
        
        # Default ordering by created_at if exists
        if hasattr(self.model, 'created_at'):
            query = query.order_by(self.model.created_at.desc())
        
        query = query.offset(skip).limit(limit)
        result = await db.execute(query)
        return result.scalars().all()