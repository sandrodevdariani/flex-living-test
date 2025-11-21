from __future__ import annotations

from datetime import datetime
from typing import Dict, List, Optional

from pydantic import BaseModel, Field


class ReviewCategory(BaseModel):
    category: str
    rating: Optional[float] = None


class NormalizedReview(BaseModel):
    review_id: str = Field(..., alias="id")
    listing_id: str
    listing_name: str
    channel: str
    review_type: str
    status: str
    rating: Optional[float] = None
    categories: List[ReviewCategory]
    submitted_at: datetime
    reviewer_name: str
    review_text: str
    approved: bool = False

    class Config:
        allow_population_by_field_name = True


class PropertyPerformance(BaseModel):
    listing_id: str
    listing_name: str
    review_count: int
    published_count: int
    pending_count: int
    average_rating: Optional[float]
    category_averages: Dict[str, float] = Field(default_factory=dict)
    latest_review_date: Optional[datetime] = None


class ListingFilterOption(BaseModel):
    id: str
    name: str


class FilterOptions(BaseModel):
    channels: List[str] = Field(default_factory=list)
    listings: List[ListingFilterOption] = Field(default_factory=list)
    statuses: List[str] = Field(default_factory=list)
    categories: List[str] = Field(default_factory=list)


class ReviewsResponse(BaseModel):
    reviews: List[NormalizedReview]
    properties: List[PropertyPerformance]
    filters: FilterOptions


class ApprovalPayload(BaseModel):
    approved: bool


