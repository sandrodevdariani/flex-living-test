from __future__ import annotations

import json
from pathlib import Path
from typing import Any, Dict, List

import httpx

from app.config import Settings


class HostawayClient:
    """
    Lightweight wrapper around the Hostaway Reviews API with mock-data fallback.
    """

    def __init__(self, settings: Settings):
        self._settings = settings

    async def fetch_reviews(self) -> List[Dict[str, Any]]:
        if self._settings.use_mock_hostaway_data:
            return self._load_mock_reviews()

        params = {"accountId": self._settings.hostaway_account_id}
        headers = {"Authorization": self._settings.hostaway_api_key}

        try:
            async with httpx.AsyncClient(timeout=15.0) as client:
                response = await client.get(
                    self._settings.hostaway_base_url, params=params, headers=headers
                )
                response.raise_for_status()
                payload = response.json()
        except httpx.HTTPError:
            # Fall back to mock data when the sandbox is unavailable
            return self._load_mock_reviews()

        if payload.get("status") != "success":
            return []

        return payload.get("result", [])

    def _load_mock_reviews(self) -> List[Dict[str, Any]]:
        mock_path: Path = self._settings.mock_data_path
        if not mock_path.exists():
            return []
        with mock_path.open("r", encoding="utf-8") as fp:
            return json.load(fp)


