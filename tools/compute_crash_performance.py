"""
Tool: compute_crash_performance.py
Layer 3 — Analysis Engine | B.L.A.S.T. v1.1

Computes how a fund performed during specific historical market crashes.
Uses real NAV history to calculate drawdown during each crash window.

Usage:
    from tools.compute_crash_performance import get_crash_stats
    stats = get_crash_stats(nav_history)
"""

from datetime import date


# ── Defined crash windows ──────────────────────────────────────────────────
CRASH_EVENTS = [
    {
        "id":    "covid_2020",
        "label": "COVID Crash",
        "emoji": "🦠",
        "start": "2020-01-20",
        "trough":"2020-03-23",
        "end":   "2020-11-01",
        "desc":  "Global markets crashed ~35% as COVID-19 spread worldwide."
    },
    {
        "id":    "rate_hike_2022",
        "label": "US Rate Hike 2022",
        "emoji": "📈",
        "start": "2022-01-01",
        "trough":"2022-06-17",
        "end":   "2022-12-31",
        "desc":  "Global selloff as the US Fed raised rates aggressively."
    },
    {
        "id":    "gfc_2008",
        "label": "Global Financial Crisis",
        "emoji": "🏦",
        "start": "2008-01-01",
        "trough":"2009-03-09",
        "end":   "2009-12-31",
        "desc":  "The worst financial crisis since the Great Depression."
    },
    {
        "id":    "demonetisation_2016",
        "label": "Demonetisation Shock",
        "emoji": "💸",
        "start": "2016-11-08",
        "trough":"2016-12-26",
        "end":   "2017-03-31",
        "desc":  "India's sudden demonetisation announcement in Nov 2016."
    },
]


def _get_nav_at(nav_history: list[dict], date_str: str) -> float | None:
    """Return NAV closest to the given date (searches ±30 days)."""
    navs_by_date = {r["date"]: r["nav"] for r in nav_history}

    # Try exact match first
    if date_str in navs_by_date:
        return navs_by_date[date_str]

    # Find nearest available date within ±30 days
    from datetime import datetime, timedelta
    target = datetime.strptime(date_str, "%Y-%m-%d")
    for delta in range(1, 31):
        for d in [target + timedelta(days=delta), target - timedelta(days=delta)]:
            key = d.strftime("%Y-%m-%d")
            if key in navs_by_date:
                return navs_by_date[key]
    return None


def get_crash_stats(nav_history: list[dict]) -> list[dict]:
    """
    For each crash event, computes:
      - drawdown_pct: how much the fund fell from start to trough
      - recovery_return_pct: how much it gained from trough to end
      - fund_had_data: whether the fund existed during this crash

    Returns list of crash result dicts.
    """
    results = []

    fund_dates = set(r["date"] for r in nav_history)
    fund_start = min(fund_dates)

    for event in CRASH_EVENTS:
        # Skip if fund didn't exist yet
        if fund_start > event["trough"]:
            results.append({
                **event,
                "fund_had_data":      False,
                "drawdown_pct":       None,
                "recovery_return_pct":None,
                "crash_rating":       "N/A",
                "crash_label":        "No Data",
                "crash_color":        "#64748b",
            })
            continue

        nav_start   = _get_nav_at(nav_history, event["start"])
        nav_trough  = _get_nav_at(nav_history, event["trough"])
        nav_end     = _get_nav_at(nav_history, event["end"])

        if not nav_start or not nav_trough:
            results.append({
                **event,
                "fund_had_data":      False,
                "drawdown_pct":       None,
                "recovery_return_pct":None,
                "crash_rating":       "N/A",
                "crash_label":        "No Data",
                "crash_color":        "#64748b",
            })
            continue

        drawdown = ((nav_trough - nav_start) / nav_start) * 100
        recovery = ((nav_end - nav_trough) / nav_trough) * 100 if nav_end else None

        # Crash rating: how resilient was this fund?
        if drawdown > -15:
            rating, label, color = "A", "Excellent 🟢", "#10b981"
        elif drawdown > -25:
            rating, label, color = "B", "Good 🟡", "#f59e0b"
        elif drawdown > -35:
            rating, label, color = "C", "Average 🟠", "#f97316"
        else:
            rating, label, color = "D", "Weak 🔴", "#ef4444"

        results.append({
            **event,
            "fund_had_data":       True,
            "drawdown_pct":        round(drawdown, 2),
            "recovery_return_pct": round(recovery, 2) if recovery else None,
            "crash_rating":        rating,
            "crash_label":         label,
            "crash_color":         color,
        })

    return results


if __name__ == "__main__":
    from tools.fetch_nav_history import get_nav_history
    history = get_nav_history("120503")  # Mirae Asset Large Cap
    stats   = get_crash_stats(history)
    for s in stats:
        print(f"{s['emoji']} {s['label']}: drawdown={s['drawdown_pct']}% | rating={s['crash_rating']} | recovery={s['recovery_return_pct']}%")
