"""
Tool: fetch_nav_history.py
Layer 3 — Data Collection | B.L.A.S.T.

Fetches full historical NAV for a fund via mfapi.in.
Caches per-fund to .tmp/nav_{scheme_code}.json (7 days).

Usage:
    from tools.fetch_nav_history import get_nav_history
    history = get_nav_history("120503")
    # Returns: [{"date": "2024-01-15", "nav": 123.45}, ...]  sorted oldest-first
"""

import json
import os
import time
import requests
from pathlib import Path

MFAPI_BASE  = os.environ.get("MFAPI_BASE_URL", "https://api.mfapi.in/mf")
CACHE_DAYS  = 7
TMP_DIR     = Path(".tmp")


def _cache_path(scheme_code: str) -> Path:
    return TMP_DIR / f"nav_{scheme_code}.json"


def _is_cache_valid(scheme_code: str) -> bool:
    p = _cache_path(scheme_code)
    if not p.exists():
        return False
    age_days = (time.time() - p.stat().st_mtime) / 86400
    return age_days < CACHE_DAYS


def _fetch_from_mfapi(scheme_code: str) -> list[dict]:
    """Fetch NAV history from mfapi.in and return cleaned list."""
    url  = f"{MFAPI_BASE}/{scheme_code}"
    resp = requests.get(url, timeout=15)
    resp.raise_for_status()

    data = resp.json()
    if data.get("status") != "SUCCESS":
        raise ValueError(f"mfapi.in returned non-success status for {scheme_code}")

    raw = data.get("data", [])
    cleaned = []
    for record in raw:
        try:
            # mfapi dates are DD-MM-YYYY → convert to YYYY-MM-DD
            d, m, y = record["date"].split("-")
            iso_date = f"{y}-{m}-{d}"
            nav      = float(record["nav"])
            cleaned.append({"date": iso_date, "nav": nav})
        except (KeyError, ValueError):
            continue

    # Sort oldest-first
    cleaned.sort(key=lambda x: x["date"])
    return cleaned


def get_nav_history(scheme_code: str, force_refresh: bool = False) -> list[dict]:
    """Return NAV history for a fund. Uses 7-day cache."""
    TMP_DIR.mkdir(exist_ok=True)
    cache = _cache_path(scheme_code)

    if not force_refresh and _is_cache_valid(scheme_code):
        with cache.open() as f:
            return json.load(f)

    history = _fetch_from_mfapi(scheme_code)

    with cache.open("w") as f:
        json.dump(history, f, indent=2)

    return history


def get_nav_series(scheme_code: str) -> tuple[list[str], list[float]]:
    """Convenience: returns (dates_list, navs_list) as separate lists."""
    history = get_nav_history(scheme_code)
    dates = [r["date"] for r in history]
    navs  = [r["nav"]  for r in history]
    return dates, navs


if __name__ == "__main__":
    code    = "120503"
    history = get_nav_history(code, force_refresh=True)
    print(f"Fund {code}: {len(history)} NAV records")
    print("Latest:", history[-1])
    print("Oldest:", history[0])
