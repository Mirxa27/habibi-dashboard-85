from typing import Optional
from datetime import date

from sqlalchemy import Column, String, ForeignKey, Date, DECIMAL, Text, Integer, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.db.base_class import Base


class MaintenanceRequest(Base):
    __tablename__ = "maintenance_requests"
    
    # References
    property_id = Column(UUID(as_uuid=True), ForeignKey("properties.id", ondelete="CASCADE"))
    reported_by = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"))
    assigned_to = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"))
    
    # Request Details
    title = Column(String(255), nullable=False)
    description = Column(Text)
    category = Column(String(50))  # plumbing, electrical, hvac, appliance, structural, other
    priority = Column(String(20), default="medium")  # low, medium, high, urgent
    status = Column(String(50), default="open")  # open, in_progress, on_hold, resolved, closed
    
    # Cost Information
    estimated_cost = Column(DECIMAL(10, 2))
    actual_cost = Column(DECIMAL(10, 2))
    
    # Scheduling
    scheduled_date = Column(Date)
    completed_date = Column(Date)
    
    # Resolution
    resolution_notes = Column(Text)
    
    # Attachments and Metadata
    attachments = Column(JSON, default=list)  # List of file URLs
    metadata = Column(JSON, default=dict)
    
    # Relationships
    property = relationship("Property", back_populates="maintenance_requests")
    reporter = relationship("User", foreign_keys=[reported_by], back_populates="maintenance_requests_reported")
    assignee = relationship("User", foreign_keys=[assigned_to], back_populates="maintenance_requests_assigned")
    
    @property
    def is_overdue(self) -> bool:
        """Check if maintenance request is overdue"""
        if self.scheduled_date and self.status not in ['resolved', 'closed']:
            return self.scheduled_date < date.today()
        return False
    
    @property
    def days_open(self) -> int:
        """Calculate days since request was opened"""
        if self.created_at:
            from datetime import datetime
            return (datetime.utcnow() - self.created_at).days
        return 0
    
    def can_close(self) -> bool:
        """Check if request can be closed"""
        return self.status in ['resolved']