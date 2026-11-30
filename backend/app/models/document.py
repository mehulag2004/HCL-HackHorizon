"""
Document-related ORM models: Document, ExtractedField, VerificationResult, ValidationFailure.
"""

import uuid
from datetime import datetime

from sqlalchemy import Column, String, DateTime, ForeignKey, Text, Float, Integer, Boolean, JSON
from sqlalchemy.orm import relationship

from app.core.database import Base


class Document(Base):
    __tablename__ = "documents"

    id: str = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    application_id: str = Column(String(36), ForeignKey("applications.id"), nullable=False, index=True)
    declared_type: str = Column(
        String(100), nullable=False
    )  # identity_proof | address_proof | bank_statement | income_proof | business_registration | tax_document
    file_name: str = Column(String(500), nullable=False)
    file_path: str = Column(String(1000), nullable=True)
    file_url: str = Column(String(1000), nullable=True)
    file_size: int = Column(Integer, nullable=True)
    file_format: str = Column(String(20), nullable=True)
    status: str = Column(
        String(50), nullable=False, default="uploaded"
    )  # uploaded | processing | verified | needs_correction | needs_human_review | rejected | error
    upload_hash: str = Column(String(128), nullable=True)  # SHA-256 of file content for duplicate detection
    created_at: datetime = Column(DateTime, default=datetime.utcnow)
    updated_at: datetime = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    application = relationship("Application", back_populates="documents")
    extracted_fields = relationship("ExtractedField", back_populates="document", lazy="selectin", cascade="all, delete-orphan")
    verification_results = relationship("VerificationResult", back_populates="document", lazy="selectin", cascade="all, delete-orphan")


class ExtractedField(Base):
    __tablename__ = "extracted_fields"

    id: str = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    document_id: str = Column(String(36), ForeignKey("documents.id"), nullable=False, index=True)
    field_name: str = Column(String(100), nullable=False)
    field_value: str = Column(Text, nullable=True)
    confidence: float = Column(Float, nullable=True)
    created_at: datetime = Column(DateTime, default=datetime.utcnow)

    document = relationship("Document", back_populates="extracted_fields")


class VerificationResult(Base):
    __tablename__ = "verification_results"

    id: str = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    document_id: str = Column(String(36), ForeignKey("documents.id"), nullable=False, index=True)
    overall_status: str = Column(
        String(50), nullable=False
    )  # verified | needs_correction | needs_human_review | error
    overall_confidence: float = Column(Float, nullable=True)
    classified_type: str = Column(String(100), nullable=True)
    ocr_confidence: float = Column(Float, nullable=True)
    image_quality_score: float = Column(Float, nullable=True)
    processing_time_ms: int = Column(Integer, nullable=True)
    details_json: dict = Column(JSON, nullable=True, default=dict)
    created_at: datetime = Column(DateTime, default=datetime.utcnow)

    document = relationship("Document", back_populates="verification_results")
    validation_failures = relationship("ValidationFailure", back_populates="verification_result", lazy="selectin", cascade="all, delete-orphan")


class ValidationFailure(Base):
    __tablename__ = "validation_failures"

    id: str = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    verification_result_id: str = Column(String(36), ForeignKey("verification_results.id"), nullable=False, index=True)
    rule_name: str = Column(String(100), nullable=False)
    severity: str = Column(String(20), nullable=False, default="error")  # error | warning | info
    message: str = Column(Text, nullable=False)
    details_json: dict = Column(JSON, nullable=True, default=dict)
    created_at: datetime = Column(DateTime, default=datetime.utcnow)

    verification_result = relationship("VerificationResult", back_populates="validation_failures")
