"""
backend/main.py — FastAPI Application Entry Point
B.L.A.S.T. System | SIP Analyzer

Start: uvicorn backend.main:app --reload --port 8000
Docs:  http://localhost:8000/docs
"""

import os
import sys
from pathlib import Path

# Ensure project root is in path so tools/ can be imported
sys.path.insert(0, str(Path(__file__).parent.parent))

# Load .env
env_file = Path(__file__).parent.parent / ".env"
if env_file.exists():
    for line in env_file.read_text().splitlines():
        if "=" in line and not line.startswith("#"):
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip())

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.routes.funds      import router as funds_router
from backend.routes.chat       import router as chat_router
from backend.routes.crash_test import router as crash_router
from backend.routes.simulate   import router as simulate_router

# ── App Config ────────────────────────────────────────────────────────────────
app = FastAPI(
    title       = "SIP Analyzer API",
    description = "AI-Powered Mutual Fund Intelligence Platform | B.L.A.S.T. Architecture",
    version     = "1.1.0",
    docs_url    = "/docs",
    redoc_url   = "/redoc"
)

# ── CORS (allow React dev server) ─────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins     = ["http://localhost:5173", "http://localhost:3000"],
    allow_credentials = True,
    allow_methods     = ["*"],
    allow_headers     = ["*"],
)

# ── Routers ───────────────────────────────────────────────────────────────────
app.include_router(funds_router)
app.include_router(chat_router)
app.include_router(crash_router)
app.include_router(simulate_router)


# ── Health Check ──────────────────────────────────────────────────────────────
@app.get("/", tags=["Health"])
async def health():
    return {
        "status":    "✅ SIP Analyzer API is running",
        "version":   "1.1.0",
        "disclaimer": "Not SEBI registered. Not financial advice."
    }


@app.get("/health", tags=["Health"])
async def health_check():
    return {"status": "ok"}
