# Data Collection SOP
# Architecture Layer 1 | B.L.A.S.T.

## Goal
Fetch fund metadata and NAV history reliably from free public sources.

## Sources

### Source 1: AMFI Daily NAV File
- URL: `https://www.amfiindia.com/spages/NAVAll.txt`
- Format: Semicolon-delimited text
- Fields: Scheme Code; Scheme Name; ISIN; NAV; Date
- Update time: Daily ~6 PM IST
- Cache: Save to `.tmp/amfi_nav_latest.txt`, refresh if file > 24 hours old

### Source 2: mfapi.in Historical NAV
- URL: `https://api.mfapi.in/mf/{scheme_code}`
- Format: JSON  `{"status": "SUCCESS", "data": [{"date": "DD-MM-YYYY", "nav": "123.45"}]}`
- Returns: Full historical NAV (all dates since inception)
- Rate limit: Unknown — use 0.5s delay between requests
- Cache: Save per-fund to `.tmp/nav_{scheme_code}.json`

## Cache Rules
1. Check if `.tmp/` file exists
2. Check if file age < 24 hours (except per-fund NAV: cache for 7 days)
3. If stale or missing: re-fetch and overwrite

## Error Handling
- HTTP 404 from mfapi.in → log to `progress.md`, skip fund
- HTTP 429 (rate limit) → wait 5 seconds, retry once
- AMFI file unavailable → use previous cached version with warning
- NAV history < 252 trading days (1 year) → exclude fund from ranking

## Data Cleaning
- mfapi dates are DD-MM-YYYY → convert to YYYY-MM-DD for pandas
- NAV values are strings → cast to float
- Remove duplicate date entries (keep latest)
- Sort chronologically ascending
