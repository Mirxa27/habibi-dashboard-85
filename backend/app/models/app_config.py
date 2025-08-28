from sqlalchemy import Column, String
from sqlalchemy.dialects.postgresql import JSONB

from app.db.base_class import Base


class AppConfig(Base):
    key = Column(String, unique=True, index=True, nullable=False)
    data = Column(JSONB, nullable=False, default=dict)

