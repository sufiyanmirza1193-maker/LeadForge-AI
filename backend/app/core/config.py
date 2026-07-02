"""
LeadForge AI — Application Configuration
Uses pydantic-settings to load environment variables with type validation.
"""

from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
    )

    # Database
    database_url: str = "sqlite+aiosqlite:///./leadforge_ai.db"

    # JWT Authentication
    jwt_secret_key: str = "dev-secret-key-do-not-use-in-production"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 30
    refresh_token_expire_days: int = 7

    # Application
    app_name: str = "LeadForge AI"
    app_version: str = "1.0.0"
    debug: bool = True
    environment: str = "development"

    # CORS
    frontend_url: str = "http://localhost:5173"

    @property
    def cors_origins(self) -> list[str]:
        """Allowed CORS origins."""
        return [self.frontend_url]


@lru_cache()
def get_settings() -> Settings:
    """Cached settings instance — reads env vars once."""
    return Settings()
