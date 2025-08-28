from typing import Optional

from sqlalchemy import Column, String, ForeignKey, Integer, JSON
from sqlalchemy.dialects.postgresql import UUID, INET
from sqlalchemy.orm import relationship

from app.db.base_class import Base


class AuditLog(Base):
    __tablename__ = "audit_logs"
    
    # Reference
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"))
    
    # Action Details
    action = Column(String(100), nullable=False)
    resource_type = Column(String(50))
    resource_id = Column(UUID(as_uuid=True))
    
    # Change Tracking
    old_values = Column(JSON)
    new_values = Column(JSON)
    
    # Request Information
    ip_address = Column(INET)
    user_agent = Column(String)
    request_id = Column(String(100))
    
    # Response Information
    response_status = Column(Integer)
    duration_ms = Column(Integer)
    
    # Metadata
    metadata = Column(JSON, default=dict)
    
    # Relationships
    user = relationship("User", back_populates="audit_logs")
    
    @classmethod
    def log_action(cls, user_id: str, action: str, resource_type: str = None, 
                   resource_id: str = None, old_values: dict = None, 
                   new_values: dict = None, **kwargs):
        """Create an audit log entry"""
        return cls(
            user_id=user_id,
            action=action,
            resource_type=resource_type,
            resource_id=resource_id,
            old_values=old_values,
            new_values=new_values,
            **kwargs
        )