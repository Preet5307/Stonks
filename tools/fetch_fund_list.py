"""
Tool: fetch_fund_list.py
Layer 3 — Data Collection | B.L.A.S.T.

Fetches all mutual fund scheme codes + names from AMFI.
Caches result to .tmp/fund_list.json (refreshed every 24 hours).

Usage:
    from tools.fetch_fund_list import get_fund_list
    funds = get_fund_list()   # returns list of dicts
"""

import json
import os
import time
import requests
from pathlib import Path
from datetime import datetime, timedelta

AMFI_URL    = os.environ.get("AMFI_BASE_URL", "https://www.amfiindia.com/spages/NAVAll.txt")
CACHE_FILE  = Path(".tmp/fund_list.json")
CACHE_HOURS = 24


def _is_cache_valid() -> bool:
    if not CACHE_FILE.exists():
        return False
    age = time.time() - CACHE_FILE.stat().st_mtime
    return age < CACHE_HOURS * 3600


def _fetch_from_amfi() -> list[dict]:
    """Parse AMFI NAV text file into list of fund dicts."""
    resp = requests.get(AMFI_URL, timeout=15)
    resp.raise_for_status()

    funds = []
    current_category = ""
    current_amc      = ""

    for line in resp.text.splitlines():
        line = line.strip()
        if not line:
            continue
        # Header lines (no semicolon) = AMC name or category
        if ";" not in line:
            if line.endswith("Mutual Fund"):
                current_amc = line
            else:
                current_category = line
            continue

        parts = [p.strip() for p in line.split(";")]
        if len(parts) < 5:
            continue

        scheme_code = parts[0]
        scheme_name = parts[3]
        nav_str     = parts[4]
        nav_date    = parts[5] if len(parts) > 5 else ""

        try:
            nav = float(nav_str)
        except ValueError:
            continue

        # Only include Open-ended funds (scheme code is numeric)
        if not scheme_code.isdigit():
            continue

        funds.append({
            "scheme_code": scheme_code,
            "scheme_name": scheme_name,
            "amc":         current_amc,
            "category":    current_category,
            "nav":         nav,
            "nav_date":    nav_date,
        })

    return funds


def get_fund_list(force_refresh: bool = False) -> list[dict]:
    """Return list of all AMFI funds. Uses cache when valid."""
    CACHE_FILE.parent.mkdir(exist_ok=True)

    if not force_refresh and _is_cache_valid():
        with CACHE_FILE.open() as f:
            return json.load(f)

    print("📡 Fetching fund list from AMFI ...")
    funds = _fetch_from_amfi()

    with CACHE_FILE.open("w") as f:
        json.dump(funds, f, indent=2)

    print(f"✅ Fetched {len(funds)} funds. Cached to {CACHE_FILE}")
    return funds


if __name__ == "__main__":
    funds = get_fund_list(force_refresh=True)
    print(f"Total funds: {len(funds)}")
    print("Sample:", funds[:2])
