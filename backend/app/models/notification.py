from typing import Optional
from datetime import datetime

from sqlalchemy import Column, String, ForeignKey, DateTime, Text, Boolean, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.db.base_class import Base


class Notification(Base):
    __tablename__ = "notifications"
    
    # Reference
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"))
    
    # Notification Details
    type = Column(String(50), nullable=False)  # booking, payment, maintenance, system, marketing
    title = Column(String(255), nullable=False)
    message = Column(Text)
    action_url = Column(Text)
    
    # Status
    is_read = Column(Boolean, default=False, index=True)
    read_at = Column(DateTime)
    
    # Priority and Expiry
    priority = Column(String(20), default="normal")  # low, normal, high, urgent
    expires_at = Column(DateTime)
    
    # Metadata
    metadata = Column(JSON, default=dict)
    
    # Relationships
    user = relationship("User", back_populates="notifications")
    
    @property
    def is_expired(self) -> bool:
        """Check if notification has expired"""
        if self.expires_at:
            return self.expires_at < datetime.utcnow()
        return False
    
    def mark_as_read(self):
        """Mark notification as read"""
        self.is_read = True
        self.read_at = datetime.utcnow()