"""
Application configuration loaded from environment variables.
"""

import os
from typing import Optional
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Global application settings sourced from env vars / .env file."""

    # ── App ──────────────────────────────────────────────────────────────
    APP_NAME: str = "AI Document Verification & Smart Onboarding Platform"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False
    DEMO_MODE: bool = True  # Enables synthetic data when True

    # ── Database ─────────────────────────────────────────────────────────
    DATABASE_URL: str = "sqlite+aiosqlite:///./onboarding.db"

    # ── Supabase ─────────────────────────────────────────────────────────
    SUPABASE_URL: Optional[str] = None
    SUPABASE_KEY: Optional[str] = None
    SUPABASE_STORAGE_BUCKET: str = "documents"

    # ── Google Gemini ────────────────────────────────────────────────────
    GEMINI_API_KEY: Optional[str] = None
    GEMINI_MODEL: str = "gemini-2.0-flash"
    GEMINI_TIMEOUT: int = 30
    GEMINI_MAX_RETRIES: int = 3

    # ── Document processing ──────────────────────────────────────────────
    MAX_FILE_SIZE_MB: int = 20
    ALLOWED_FILE_FORMATS: list[str] = ["pdf", "jpg", "jpeg", "png", "tiff", "bmp", "webp"]
    MIN_IMAGE_WIDTH: int = 300
    MIN_IMAGE_HEIGHT: int = 300
    BLUR_THRESHOLD: float = 100.0
    MIN_IMAGE_QUALITY: float = 0.4
    MIN_OCR_CONFIDENCE: float = 0.5

    # ── Verification thresholds ──────────────────────────────────────────
    NAME_MATCH_THRESHOLD: int = 80
    ADDRESS_MATCH_THRESHOLD: int = 70
    BANK_STATEMENT_MAX_AGE_DAYS: int = 90

    # ── Storage ──────────────────────────────────────────────────────────
    LOCAL_UPLOAD_DIR: str = os.path.join(
        os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))),
        "uploads",
    )
    SIGNED_URL_EXPIRY_SECONDS: int = 3600

    # ── OCR ──────────────────────────────────────────────────────────────
    OCR_LANGUAGES: list[str] = ["en"]

    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()
