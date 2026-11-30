"""
Validation rule ORM model.
"""

import uuid
from datetime import datetime

from sqlalchemy import Column, String, Boolean, DateTime, Text, JSON, Float

from app.core.database import Base


class ValidationRule(Base):
    __tablename__ = "validation_rules"

    id: str = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    rule_name: str = Column(String(100), unique=True, nullable=False, index=True)
    display_name: str = Column(String(255), nullable=False)
    description: str = Column(Text, nullable=True)
    is_active: bool = Column(Boolean, default=True)
    severity: str = Column(String(20), nullable=False, default="error")  # error | warning | info
    applicable_document_types: list = Column(
        JSON, nullable=True, default=list
    )  # empty list = applies to all types
    parameters: dict = Column(JSON, nullable=True, default=dict)  # configurable thresholds, etc.
    created_at: datetime = Column(DateTime, default=datetime.utcnow)
    updated_at: datetime = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
