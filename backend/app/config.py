from __future__ import annotations

from functools import lru_cache
from pathlib import Path
from typing import Optional

from pydantic import Field
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    hostaway_base_url: str = Field(
        "https://sandbox.hostaway.com/v1/reviews",
        description="Hostaway Reviews API base URL",
    )
    hostaway_account_id: int = Field(61148)
    hostaway_api_key: str = Field(
        "f94377ebbbb479490bb3ec364649168dc443dda2e4830facaf5de2e74ccc9152"
    )
    use_mock_hostaway_data: bool = Field(
        True,
        description="Force the service to use local mock data instead of hitting the sandbox API",
    )
    mock_data_path: Path = Field(
        Path(__file__).resolve().parent / "data" / "mock_hostaway_reviews.json"
    )
    approvals_store_path: Path = Field(
        Path(__file__).resolve().parent / "data" / "approved_reviews.json"
    )
    google_places_api_key: Optional[str] = None
    frontend_base_url: str = Field(
        "http://localhost:8000", description="Used for documentation references"
    )

    class Config:
        env_prefix = "FLEX_"
        env_file = ".env"
        env_file_encoding = "utf-8"


@lru_cache
def get_settings() -> Settings:
    return Settings()


