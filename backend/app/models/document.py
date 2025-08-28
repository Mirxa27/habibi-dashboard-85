from typing import Optional
from datetime import date

from sqlalchemy import Column, String, ForeignKey, Date, Text, Integer, Boolean, JSON
from sqlalchemy.dialects.postgresql import UUID, ARRAY
from sqlalchemy.orm import relationship

from app.db.base_class import Base


class Document(Base):
    __tablename__ = "documents"
    
    # References
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"))
    property_id = Column(UUID(as_uuid=True), ForeignKey("properties.id", ondelete="CASCADE"))
    
    # Document Information
    document_type = Column(String(50))  # contract, invoice, receipt, report, legal, insurance
    title = Column(String(255), nullable=False)
    description = Column(Text)
    
    # File Details
    file_url = Column(Text, nullable=False)
    file_name = Column(String(255))
    file_size = Column(Integer)  # in bytes
    mime_type = Column(String(100))
    
    # Access Control
    is_public = Column(Boolean, default=False)
    expiry_date = Column(Date)
    
    # Organization
    tags = Column(ARRAY(String))
    
    # Metadata
    metadata = Column(JSON, default=dict)
    
    # Relationships
    user = relationship("User", back_populates="documents")
    property = relationship("Property", back_populates="documents")
    
    @property
    def is_expired(self) -> bool:
        """Check if document is expired"""
        if self.expiry_date:
            return self.expiry_date < date.today()
        return False
    
    @property
    def file_size_mb(self) -> float:
        """Get file size in MB"""
        if self.file_size:
            return self.file_size / (1024 * 1024)
        return 0