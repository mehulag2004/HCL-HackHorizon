"""
Application ORM model.
"""

import uuid
from datetime import datetime

from sqlalchemy import Column, String, DateTime, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship

from app.core.database import Base


class Application(Base):
    __tablename__ = "applications"

    id: str = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id: str = Column(String(36), ForeignKey("users.id"), nullable=False, index=True)
    application_type: str = Column(String(100), nullable=False)  # e.g. "individual", "business"
    status: str = Column(
        String(50), nullable=False, default="draft"
    )  # draft | submitted | under_review | approved | rejected
    applicant_name: str = Column(String(255), nullable=True)
    applicant_address: str = Column(Text, nullable=True)
    metadata_json: dict = Column(JSON, nullable=True, default=dict)
    submitted_at: datetime = Column(DateTime, nullable=True)
    reviewed_at: datetime = Column(DateTime, nullable=True)
    reviewer_id: str = Column(String(36), ForeignKey("users.id"), nullable=True)
    created_at: datetime = Column(DateTime, default=datetime.utcnow)
    updated_at: datetime = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", back_populates="applications", foreign_keys=[user_id])
    documents = relationship("Document", back_populates="application", lazy="selectin")
