from typing import Optional, List
from datetime import datetime

from sqlalchemy import Boolean, Column, String, ForeignKey, Table, DateTime, Integer, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.db.base_class import Base


class User(Base):
    __tablename__ = "users"
    
    # Core fields
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    first_name = Column(String(100), nullable=True)
    last_name = Column(String(100), nullable=True)
    phone_number = Column(String(20), nullable=True)
    profile_picture = Column(String, nullable=True)
    
    # Status fields
    is_active = Column(Boolean, default=True)
    is_superuser = Column(Boolean, default=False)
    is_verified = Column(Boolean, default=False)
    
    # Security fields
    verification_token = Column(String(255), nullable=True)
    reset_token = Column(String(255), nullable=True)
    reset_token_expires = Column(DateTime, nullable=True)
    last_login = Column(DateTime, nullable=True)
    login_attempts = Column(Integer, default=0)
    locked_until = Column(DateTime, nullable=True)
    
    # 2FA fields
    two_factor_enabled = Column(Boolean, default=False)
    two_factor_secret = Column(String(255), nullable=True)
    
    # User preferences and metadata
    preferences = Column(JSON, default=dict)
    metadata = Column(JSON, default=dict)
    
    # Relationships
    properties = relationship("Property", back_populates="owner", foreign_keys="Property.owner_id")
    bookings = relationship("Booking", back_populates="user")
    investments = relationship("Investment", back_populates="investor")
    transactions = relationship("Transaction", back_populates="user")
    maintenance_requests_reported = relationship(
        "MaintenanceRequest",
        foreign_keys="MaintenanceRequest.reported_by",
        back_populates="reporter"
    )
    maintenance_requests_assigned = relationship(
        "MaintenanceRequest",
        foreign_keys="MaintenanceRequest.assigned_to",
        back_populates="assignee"
    )
    documents = relationship("Document", back_populates="user")
    notifications = relationship("Notification", back_populates="user")
    audit_logs = relationship("AuditLog", back_populates="user")
    
    # Many-to-many relationships
    roles = relationship(
        "Role",
        secondary="user_roles",
        back_populates="users"
    )
    managed_properties = relationship(
        "Property",
        secondary="property_managers",
        back_populates="managers"
    )
    
    def has_permission(self, resource: str, action: str) -> bool:
        """Check if user has specific permission"""
        if self.is_superuser:
            return True
        
        for role in self.roles:
            for permission in role.permissions:
                if permission.resource == resource and permission.action == action:
                    return True
        return False
    
    def has_role(self, role_name: str) -> bool:
        """Check if user has specific role"""
        return any(role.name == role_name for role in self.roles)
    
    @property
    def full_name(self) -> str:
        """Get user's full name"""
        if self.first_name and self.last_name:
            return f"{self.first_name} {self.last_name}"
        return self.first_name or self.last_name or self.email


class Role(Base):
    __tablename__ = "roles"
    
    name = Column(String(50), unique=True, nullable=False)
    description = Column(String, nullable=True)
    is_system = Column(Boolean, default=False)
    
    # Relationships
    users = relationship(
        "User",
        secondary="user_roles",
        back_populates="roles"
    )
    permissions = relationship(
        "Permission",
        secondary="role_permissions",
        back_populates="roles"
    )


class Permission(Base):
    __tablename__ = "permissions"
    
    resource = Column(String(100), nullable=False)
    action = Column(String(50), nullable=False)
    description = Column(String, nullable=True)
    
    # Relationships
    roles = relationship(
        "Role",
        secondary="role_permissions",
        back_populates="permissions"
    )


# Association tables
user_roles = Table(
    "user_roles",
    Base.metadata,
    Column("user_id", UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), primary_key=True),
    Column("role_id", UUID(as_uuid=True), ForeignKey("roles.id", ondelete="CASCADE"), primary_key=True),
    Column("assigned_by", UUID(as_uuid=True), ForeignKey("users.id"), nullable=True),
    Column("assigned_at", DateTime, default=datetime.utcnow)
)

role_permissions = Table(
    "role_permissions",
    Base.metadata,
    Column("role_id", UUID(as_uuid=True), ForeignKey("roles.id", ondelete="CASCADE"), primary_key=True),
    Column("permission_id", UUID(as_uuid=True), ForeignKey("permissions.id", ondelete="CASCADE"), primary_key=True),
    Column("created_at", DateTime, default=datetime.utcnow)
)

property_managers = Table(
    "property_managers",
    Base.metadata,
    Column("user_id", UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), primary_key=True),
    Column("property_id", UUID(as_uuid=True), ForeignKey("properties.id", ondelete="CASCADE"), primary_key=True),
    Column("role", String(50), default="manager"),
    Column("permissions", JSON, default=dict),
    Column("assigned_at", DateTime, default=datetime.utcnow),
    Column("assigned_by", UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
)