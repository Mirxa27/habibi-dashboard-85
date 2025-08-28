from typing import Optional

from sqlalchemy import Column, String, ForeignKey, Boolean, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from sqlalchemy import UniqueConstraint

from app.db.base_class import Base


class SystemSetting(Base):
    __tablename__ = "system_settings"
    
    # Setting Details
    category = Column(String(50), nullable=False)
    key = Column(String(100), nullable=False)
    value = Column(JSON, nullable=False)
    description = Column(String)
    
    # Access Control
    is_public = Column(Boolean, default=False)
    is_encrypted = Column(Boolean, default=False)
    
    # Audit
    updated_by = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"))
    
    # Unique constraint on category and key
    __table_args__ = (
        UniqueConstraint('category', 'key', name='_category_key_uc'),
    )
    
    @classmethod
    def get_setting(cls, session, category: str, key: str, default=None):
        """Get a setting value"""
        setting = session.query(cls).filter_by(category=category, key=key).first()
        if setting:
            return setting.value
        return default
    
    @classmethod
    def set_setting(cls, session, category: str, key: str, value, 
                   description: str = None, is_public: bool = False,
                   updated_by: str = None):
        """Set a setting value"""
        setting = session.query(cls).filter_by(category=category, key=key).first()
        if setting:
            setting.value = value
            if description:
                setting.description = description
            setting.is_public = is_public
            setting.updated_by = updated_by
        else:
            setting = cls(
                category=category,
                key=key,
                value=value,
                description=description,
                is_public=is_public,
                updated_by=updated_by
            )
            session.add(setting)
        return setting
    
    @classmethod
    def get_category_settings(cls, session, category: str):
        """Get all settings for a category"""
        settings = session.query(cls).filter_by(category=category).all()
        return {s.key: s.value for s in settings}
    
    @classmethod
    def get_public_settings(cls, session):
        """Get all public settings"""
        settings = session.query(cls).filter_by(is_public=True).all()
        result = {}
        for s in settings:
            if s.category not in result:
                result[s.category] = {}
            result[s.category][s.key] = s.value
        return result