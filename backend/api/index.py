import sys
from pathlib import Path

# Ensure the backend package is importable when running inside Vercel's
# serverless function environment.
sys.path.append(str(Path(__file__).resolve().parents[1]))

from app.main import app

# Vercel looks for `handler` by default when routing Python requests.
handler = app

