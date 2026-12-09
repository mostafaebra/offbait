"""All settings come from environment variables (or the project-root .env file)."""
from decimal import Decimal
from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict

ENV_FILE = Path(__file__).resolve().parents[3] / ".env"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=ENV_FILE, env_ignore_empty=True, extra="ignore")

    # "production" is the default on purpose: forgetting to set it must never weaken security.
    environment: Literal["development", "test", "production"] = "production"
    database_url: str
    server_private_key: SecretStr          # base64 PKCS8 P-256 key (payload encryption)
    hash_secret: SecretStr = Field(min_length=32)

    cookie_secure: bool = True
    session_days: int = 30
    max_body_bytes: int = 64 * 1024

    smtp_host: str | None = None
    smtp_port: int = 587
    smtp_user: str | None = None
    smtp_password: SecretStr | None = None
    mail_from: str | None = None
    support_email: str | None = None

    # Product photos uploaded from the admin. Keep it on a disk that is backed up.
    upload_dir: Path = Path(__file__).resolve().parents[2] / "uploads"

    currency: str = "EGP"
    shipping_fee: Decimal | None = None    # unset = "confirmed before delivery"


@lru_cache
def get_settings() -> Settings:
    return Settings()
