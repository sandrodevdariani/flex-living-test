from __future__ import annotations

from collections import defaultdict
from datetime import datetime
from typing import Dict, Iterable, List, Optional

from app.schemas import (
    FilterOptions,
    ListingFilterOption,
    NormalizedReview,
    PropertyPerformance,
    ReviewCategory,
    ReviewsResponse,
)
from app.services.approval_store import ApprovalStore
from app.services.hostaway_client import HostawayClient


class ReviewService:
    """
    Coordinates data retrieval, normalization, filtering and aggregation.
    """

    def __init__(self, hostaway_client: HostawayClient, approval_store: ApprovalStore):
        self._hostaway = hostaway_client
        self._approvals = approval_store

    async def get_reviews(
        self,
        *,
        listing_id: Optional[str] = None,
        channel: Optional[str] = None,
        status: Optional[str] = None,
        min_rating: Optional[float] = None,
        category: Optional[str] = None,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None,
        sort_by: str = "date_desc",
    ) -> ReviewsResponse:
        raw_reviews = await self._hostaway.fetch_reviews()
        approvals = await self._approvals.list()
        normalized = [self._normalize(entry, approvals) for entry in raw_reviews]
        filtered = self._apply_filters(
            normalized,
            listing_id=listing_id,
            channel=channel,
            status=status,
            min_rating=min_rating,
            category=category,
            start_date=start_date,
            end_date=end_date,
        )
        ordered = self._apply_sorting(filtered, sort_by)
        properties = self._aggregate_properties(ordered)
        filters = self._build_filter_metadata(normalized)
        return ReviewsResponse(reviews=ordered, properties=properties, filters=filters)

    async def set_approval(self, review_id: str, approved: bool) -> Dict[str, bool]:
        return await self._approvals.set(review_id, approved)

    def _normalize(
        self, entry: Dict, approvals: Dict[str, bool]
    ) -> NormalizedReview:
        listing_id = str(entry.get("listingId") or entry.get("listing_id") or "unknown")
        review_id = str(entry.get("id"))
        submitted_raw = entry.get("submittedAt")
        submitted_at = self.parse_date(submitted_raw)
        categories = [
            ReviewCategory(category=cat.get("category"), rating=cat.get("rating"))
            for cat in entry.get("reviewCategory", [])
        ]
        approved = approvals.get(review_id, False)
        return NormalizedReview(
            id=review_id,
            listing_id=listing_id,
            listing_name=entry.get("listingName") or entry.get("listing_name") or "Unknown listing",
            channel=entry.get("channel") or "Unknown",
            review_type=entry.get("type") or "guest-to-host",
            status=entry.get("status") or "published",
            rating=entry.get("rating"),
            categories=categories,
            submitted_at=submitted_at,
            reviewer_name=entry.get("guestName") or "Anonymous guest",
            review_text=entry.get("publicReview") or "",
            approved=approved,
        )

    @staticmethod
    def parse_date(value: Optional[str]) -> datetime:
        if not value:
            return datetime.utcnow()
        for fmt in ("%Y-%m-%d %H:%M:%S", "%Y-%m-%dT%H:%M:%S", "%Y-%m-%d"):
            try:
                return datetime.strptime(value, fmt)
            except ValueError:
                continue
        return datetime.utcnow()

    def _apply_filters(
        self,
        reviews: Iterable[NormalizedReview],
        *,
        listing_id: Optional[str],
        channel: Optional[str],
        status: Optional[str],
        min_rating: Optional[float],
        category: Optional[str],
        start_date: Optional[datetime],
        end_date: Optional[datetime],
    ) -> List[NormalizedReview]:
        results: List[NormalizedReview] = []
        for review in reviews:
            if listing_id and review.listing_id != listing_id:
                continue
            if channel and review.channel.lower() != channel.lower():
                continue
            if status and review.status.lower() != status.lower():
                continue
            if min_rating and (review.rating or 0) < min_rating:
                continue
            if category and not any(
                cat.category == category and (cat.rating or 0) > 0
                for cat in review.categories
            ):
                continue
            if start_date and review.submitted_at < start_date:
                continue
            if end_date and review.submitted_at > end_date:
                continue
            results.append(review)
        return results

    def _apply_sorting(
        self, reviews: List[NormalizedReview], sort_by: str
    ) -> List[NormalizedReview]:
        if sort_by == "rating_desc":
            return sorted(reviews, key=lambda r: (r.rating or 0), reverse=True)
        if sort_by == "rating_asc":
            return sorted(reviews, key=lambda r: (r.rating or 0))
        if sort_by == "date_asc":
            return sorted(reviews, key=lambda r: r.submitted_at)
        return sorted(reviews, key=lambda r: r.submitted_at, reverse=True)

    def _aggregate_properties(
        self, reviews: List[NormalizedReview]
    ) -> List[PropertyPerformance]:
        buckets: Dict[str, Dict] = defaultdict(
            lambda: {
                "listing_name": "",
                "ratings": [],
                "status_counts": defaultdict(int),
                "category_totals": defaultdict(list),
                "latest": None,
            }
        )

        for review in reviews:
            bucket = buckets[review.listing_id]
            bucket["listing_name"] = review.listing_name
            if review.rating is not None:
                bucket["ratings"].append(review.rating)
            bucket["status_counts"][review.status] += 1
            for cat in review.categories:
                if cat.rating is not None:
                    bucket["category_totals"][cat.category].append(cat.rating)
            if not bucket["latest"] or review.submitted_at > bucket["latest"]:
                bucket["latest"] = review.submitted_at

        performances: List[PropertyPerformance] = []
        for listing_id, data in buckets.items():
            ratings = data["ratings"]
            avg_rating = sum(ratings) / len(ratings) if ratings else None
            category_averages = {
                name: sum(values) / len(values)
                for name, values in data["category_totals"].items()
                if values
            }
            performances.append(
                PropertyPerformance(
                    listing_id=listing_id,
                    listing_name=data["listing_name"],
                    review_count=len(ratings) or sum(data["status_counts"].values()),
                    published_count=data["status_counts"].get("published", 0),
                    pending_count=data["status_counts"].get("pending", 0),
                    average_rating=avg_rating,
                    category_averages=category_averages,
                    latest_review_date=data["latest"],
                )
            )
        return performances

    def _build_filter_metadata(
        self, reviews: Iterable[NormalizedReview]
    ) -> FilterOptions:
        channels = sorted({review.channel for review in reviews})
        statuses = sorted({review.status for review in reviews})
        categories = sorted(
            {
                cat.category
                for review in reviews
                for cat in review.categories
                if cat.category
            }
        )
        listing_map = {}
        for review in reviews:
            listing_map[review.listing_id] = review.listing_name
        listings = [
            ListingFilterOption(id=listing_id, name=listing_map[listing_id])
            for listing_id in sorted(listing_map, key=lambda k: listing_map[k])
        ]
        return FilterOptions(
            channels=channels,
            listings=listings,
            statuses=statuses,
            categories=categories,
        )


