from __future__ import annotations

from typing import Optional

from fastapi import Depends, FastAPI, Query
from fastapi.encoders import jsonable_encoder
from fastapi.middleware.cors import CORSMiddleware

from app.config import Settings, get_settings
from app.schemas import ApprovalPayload
from app.services.approval_store import ApprovalStore
from app.services.google_reviews import GoogleReviewsClient
from app.services.hostaway_client import HostawayClient
from app.services.review_service import ReviewService

app = FastAPI(title="Flex Living Reviews API", version="0.2.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_review_service(
    app_settings: Settings = Depends(get_settings),
) -> ReviewService:
    hostaway_client = HostawayClient(app_settings)
    approval_store = ApprovalStore(app_settings.approvals_store_path)
    return ReviewService(hostaway_client, approval_store)


def get_google_client(
    app_settings: Settings = Depends(get_settings),
) -> GoogleReviewsClient:
    return GoogleReviewsClient(app_settings)


@app.get("/")
async def root():
    return {
        "status": "ok",
        "message": "Flex Living Reviews API. Use /api/reviews/hostaway for data.",
    }


@app.get("/api/reviews/hostaway")
async def hostaway_reviews(
    listing_id: Optional[str] = None,
    channel: Optional[str] = None,
    status: Optional[str] = None,
    min_rating: Optional[float] = Query(None, ge=0, le=10),
    category: Optional[str] = None,
    start_date: Optional[str] = Query(None, description="ISO date (YYYY-MM-DD)"),
    end_date: Optional[str] = Query(None, description="ISO date (YYYY-MM-DD)"),
    sort_by: str = Query("date_desc", regex="^(date_desc|date_asc|rating_desc|rating_asc)$"),
    reviews_service: ReviewService = Depends(get_review_service),
):
    def parse_date(value: Optional[str]):
        if not value:
            return None
        return ReviewService.parse_date(value)

    data = await reviews_service.get_reviews(
        listing_id=listing_id,
        channel=channel,
        status=status,
        min_rating=min_rating,
        category=category,
        start_date=parse_date(start_date),
        end_date=parse_date(end_date),
        sort_by=sort_by,
    )
    return {"status": "success", "data": jsonable_encoder(data)}


@app.post("/api/reviews/{review_id}/approval")
async def update_review_approval(
    review_id: str,
    payload: ApprovalPayload,
    reviews_service: ReviewService = Depends(get_review_service),
):
    approvals = await reviews_service.set_approval(review_id, payload.approved)
    return {"status": "success", "approvals": approvals}


@app.get("/api/google/reviews")
async def google_reviews(
    listing_name: str,
    google_client: GoogleReviewsClient = Depends(get_google_client),
):
    data = await google_client.fetch_reviews(listing_name)
    return {"status": "success", "data": data}


@app.get("/health")
async def health_check():
    return {"status": "ok"}
