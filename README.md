# Flex Living Reviews Dashboard

Full-stack tool for Flex Living managers to evaluate Hostaway reviews, approve testimonials, and preview what will surface on the public property pages. The stack consists of a FastAPI backend and a Vite/React frontend.

## Project Layout

```
flex-living-test/
├── backend/
│   ├── app/                 # FastAPI application package
│   ├── docs/DECISIONS.md    # Architecture + Google reviews notes
│   ├── main.py              # Uvicorn bootstrapper
│   └── requirements.txt
├── frontend/
│   ├── package.json         # React/Vite dependencies
│   ├── src/                 # Dashboard + property pages (React Router)
│   └── vite.config.js
└── README.md                # You are here
```

## Backend (FastAPI)

```bash
cd /Users/ssss/Desktop/working-branch/flex-living-test/backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Key endpoints:

- `GET /api/reviews/hostaway` – normalized Hostaway data (filters, sorting, aggregation)
- `POST /api/reviews/{review_id}/approval` – toggle whether a review appears publicly
- `GET /api/google/reviews` – exploratory Google Places hook (`FLEX_GOOGLE_PLACES_API_KEY` optional)
- `GET /health` – liveness probe

Configure the backend with environment variables prefixed with `FLEX_`:

```
FLEX_USE_MOCK_HOSTAWAY_DATA=false
FLEX_HOSTAWAY_API_KEY=...
FLEX_GOOGLE_PLACES_API_KEY=...
```

## Frontend (React)

```bash
cd /Users/ssss/Desktop/working-branch/flex-living-test/frontend
npm install
npm run dev
```

By default the React app talks to `http://localhost:8000`. Override via `VITE_API_BASE_URL` if the backend runs elsewhere.

Routes:

- `/` – Manager dashboard with filters, property metrics, review approvals, and Google beta panel
- `/property/:listingId` – Public-facing property view showing approved testimonials

## Deploying to Vercel

The repo is structured for two Vercel projects that point to the same Git repository:

1. **Backend project**
   - Root directory: `backend`
   - Entry point: `backend/api/index.py` exposes `handler = app` for FastAPI.
   - Environment variables to add in Vercel:
     - `PYTHONPATH=.` (so `app` is importable)
     - `FLEX_USE_MOCK_HOSTAWAY_DATA=true` (or `false` for sandbox)
     - `FLEX_HOSTAWAY_ACCOUNT_ID=61148`
     - `FLEX_HOSTAWAY_API_KEY=<sandbox key>`
     - `FLEX_GOOGLE_PLACES_API_KEY=<optional>`
   - Reminder: the JSON approval store is not persistent on Vercel’s serverless filesystem—switch to an external DB if you need durability.

2. **Frontend project**
   - Root directory: `frontend`
   - Build command: `npm run build`
   - Output directory: `dist`
   - Environment variable: `VITE_API_BASE_URL=https://<backend-project>.vercel.app`

After both deploy, the React UI will call the FastAPI endpoints via the configured base URL.

## Documentation

See `backend/docs/DECISIONS.md` for tech stack notes, normalization logic, and Google Reviews findings.

