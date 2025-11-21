from __future__ import annotations

from typing import Any, Dict, List, Optional

import httpx

from app.config import Settings


class GoogleReviewsClient:
    """
    Exploratory client for Google Places reviews. In the sandbox we only report
    feasibility unless a Places API key is configured.
    """

    def __init__(self, settings: Settings):
        self._settings = settings
        self._textsearch_url = "https://maps.googleapis.com/maps/api/place/textsearch/json"
        self._details_url = "https://maps.googleapis.com/maps/api/place/details/json"

    @property
    def is_enabled(self) -> bool:
        return bool(self._settings.google_places_api_key)

    async def fetch_reviews(self, query: str) -> Dict[str, Any]:
        if not self.is_enabled:
            return {
                "enabled": False,
                "message": "Google Places API key not configured. Provide FLEX_GOOGLE_PLACES_API_KEY to enable live reviews.",
                "results": [],
            }

        params = {"query": query, "key": self._settings.google_places_api_key}
        async with httpx.AsyncClient(timeout=15.0) as client:
            response = await client.get(self._textsearch_url, params=params)
            response.raise_for_status()
            payload = response.json()

            candidates = payload.get("results", [])
            if not candidates:
                return {
                    "enabled": True,
                    "source": "Google Places",
                    "meta": {"query": query, "candidates": 0},
                    "results": [],
                }

            place = candidates[0]
            place_id = place.get("place_id")
            if not place_id:
                return {
                    "enabled": True,
                    "source": "Google Places",
                    "meta": {"query": query, "candidates": len(candidates)},
                    "results": [],
                }

            details_params = {
                "place_id": place_id,
                "fields": "name,rating,user_ratings_total,review",
                "key": self._settings.google_places_api_key,
            }
            details_response = await client.get(self._details_url, params=details_params)
            details_response.raise_for_status()
            details_payload = details_response.json()
            reviews: List[Dict[str, Any]] = (
                details_payload.get("result", {}).get("reviews", [])
            )

        return {
            "enabled": True,
            "source": "Google Places",
            "meta": {
                "query": query,
                "place_id": place_id,
                "has_reviews": bool(reviews),
            },
            "results": reviews,
        }


