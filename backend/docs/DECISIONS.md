# Flex Living Reviews Dashboard — Design Notes

## Tech Stack

- **Backend**: FastAPI + Pydantic for structured schemas, httpx for Hostaway/Google integrations.
- **Frontend**: React (Vite) + React Router. State lives in hooks, API helpers wrap the FastAPI routes, and the Flex-inspired styling sits in a single global CSS file.
- **Storage**: JSON files for mocked Hostaway dataset and manager approvals. Easily swapped for Mongo/Postgres later.

## Review Normalization

1. Raw Hostaway entries are transformed into `NormalizedReview` objects with consistent field names (`listing_id`, `review_type`, `categories` etc.).
2. Dates are parsed with several fallbacks (`%Y-%m-%d %H:%M:%S`, ISO-8601) so historical data does not break the pipeline.
3. Per-property aggregates (`PropertyPerformance`) compute average overall rating, status counts, and category-level averages for dashboard cards.
4. Manager approvals are persisted in `app/data/approved_reviews.json` to survive restarts; `POST /api/reviews/{id}/approval` updates the store.

## Dashboard UX Decisions

- Filters live on the left column with instant feedback; server-side filtering ensures large datasets remain efficient.
- Cards highlight actionable signals: review counts, rating trend, quick link to the public property preview.
- Review stream doubles as moderation queue—each card can be approved inline, mirroring the requirement to choose website testimonials.
- Google Reviews panel is labelled “beta” and exposes JSON for transparency.
- React Router drives navigation between the dashboard and the `/property/:id` page so the backend stays API-only.

## Google Reviews Exploration

- Endpoint: `GET /api/google/reviews?listing_name=...`.
- Without `FLEX_GOOGLE_PLACES_API_KEY`, the route returns a helpful message describing how to enable the integration.
- With a valid key, the service queries Google Places Text Search, grabs the first candidate, and surfaces any `reviews` array included in the payload.
- Key risks: Places API quotas, need for Place Details call per listing to gather full review text, and privacy compliance for displaying reviewer names.

## Next Steps

- Persist approvals + review metadata in a real database (Supabase, DynamoDB, etc.).
- Replace mock Hostaway JSON with scheduled fetch + caching layer; add retry/alerting when the sandbox is empty.
- Enhance analytics (categories over time, NPS trendlines) and add CSV export.
- Harden Google integration with per-listing Place IDs, throttling, and UI surfacing alongside Hostaway data.

