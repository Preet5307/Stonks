"""
Tool: cousin_adapter.py  ← YOUR COUSIN PLUGS HIS CODE HERE
Layer 3 — Metrics Engine | B.L.A.S.T.

This adapter bridges the core system with your cousin's backend.
It receives NAV history and a user profile, and returns 6 fund metrics.

HOW YOUR COUSIN INTEGRATES HIS CODE:
1. Replace the `_placeholder_compute()` function below with his actual implementation
2. Ensure it accepts the same inputs and returns the same output schema
3. No other files need to change

Output schema (defined in gemini.md):
{
    "annual_returns_pct":           float,   # e.g. 18.5 means 18.5%
    "stability_score":              float,   # 0–10
    "risk_level":                   str,     # "Low" | "Moderate" | "High"
    "future_predicted_value":       float,   # INR, for user's SIP horizon
    "best_case_value":              float,   # INR
    "worst_case_value":             float,   # INR
    "goal_achievement_probability": float,   # 0.0–1.0
}
"""

import math
import random
import statistics
from typing import Optional


# ─────────────────────────────────────────────────────────────────────────────
# COUSIN: Replace this function with your real implementation
# ─────────────────────────────────────────────────────────────────────────────

def _placeholder_compute(
    nav_history:     list[dict],   # [{"date": "YYYY-MM-DD", "nav": float}, ...]
    sip_amount:      float,        # Monthly SIP in INR
    horizon_years:   int,          # Investment horizon
    goal_amount:     Optional[float] = None  # Target corpus (optional)
) -> dict:
    """
    PLACEHOLDER — Generates realistic-looking metrics from NAV history.
    This will be replaced by cousin's actual ML/statistical backend.
    """
    if len(nav_history) < 252:
        raise ValueError("Insufficient NAV history (need at least 1 year of data)")

    navs = [r["nav"] for r in nav_history]

    # ── Simple CAGR from full history ──────────────────────────────────────
    years_of_data = len(navs) / 252
    cagr = (navs[-1] / navs[0]) ** (1 / years_of_data) - 1

    # ── Daily returns ──────────────────────────────────────────────────────
    daily_returns = [(navs[i] - navs[i-1]) / navs[i-1] for i in range(1, len(navs))]

    # ── Standard deviation (annualized) ───────────────────────────────────
    std_daily = statistics.stdev(daily_returns)
    std_annual = std_daily * math.sqrt(252)

    # ── Stability score: inverse of volatility, normalized ────────────────
    # Low vol (0.10) → 9, High vol (0.35) → 3
    stability = max(0, min(10, 10 - (std_annual - 0.10) / 0.025))

    # ── Risk level ────────────────────────────────────────────────────────
    if std_annual < 0.15:
        risk = "Low"
    elif std_annual < 0.25:
        risk = "Moderate"
    else:
        risk = "High"

    # ── Monte Carlo future value (simplified) ────────────────────────────
    monthly_rate  = cagr / 12
    n_months      = horizon_years * 12
    # SIP FV formula: P × [((1+r)^n - 1) / r] × (1+r)
    if monthly_rate > 0:
        fv_expected = sip_amount * (((1 + monthly_rate) ** n_months - 1) / monthly_rate) * (1 + monthly_rate)
    else:
        fv_expected = sip_amount * n_months

    best_rate   = (cagr + std_annual) / 12
    worst_rate  = max(0.001, (cagr - std_annual) / 12)

    fv_best  = sip_amount * (((1 + best_rate)  ** n_months - 1) / best_rate)  * (1 + best_rate)
    fv_worst = sip_amount * (((1 + worst_rate) ** n_months - 1) / worst_rate) * (1 + worst_rate)

    # ── Goal achievement probability ──────────────────────────────────────────────────────
    if goal_amount and goal_amount > 0:
        goal_prob = min(0.99, max(0.01, (fv_expected / goal_amount) * 0.8))
    else:
        # No goal set — derive probability from each fund's own risk/return profile.
        # Higher CAGR and lower volatility → higher probability. Range ~0.20–0.95.
        # A 12% CAGR, moderate-vol fund lands around 0.68–0.72.
        cagr_factor = min(1.0, max(0.0, cagr / 0.25))              # 0.0 at 0% CAGR, 1.0 at 25%+
        vol_penalty = min(0.4, max(0.0, (std_annual - 0.10) / 0.50)) # 0 at low vol, 0.4 at very high vol
        goal_prob   = round(min(0.95, max(0.20, 0.55 + cagr_factor * 0.45 - vol_penalty)), 3)

    return {
        "annual_returns_pct":           round(cagr * 100, 2),
        "stability_score":              round(stability, 2),
        "risk_level":                   risk,
        "future_predicted_value":       round(fv_expected, 0),
        "best_case_value":              round(fv_best, 0),
        "worst_case_value":             round(fv_worst, 0),
        "goal_achievement_probability": round(goal_prob, 3),
    }


# ─────────────────────────────────────────────────────────────────────────────
# PUBLIC INTERFACE — do not modify below
# ─────────────────────────────────────────────────────────────────────────────

def compute_fund_metrics(
    nav_history:   list[dict],
    sip_amount:    float,
    horizon_years: int,
    goal_amount:   Optional[float] = None
) -> dict:
    """
    Public entry point. Calls cousin's backend (or placeholder).
    Returns the 6-metric dict per gemini.md schema.
    """
    return _placeholder_compute(nav_history, sip_amount, horizon_years, goal_amount)


if __name__ == "__main__":
    # Quick test with fake NAV data
    import random, math
    nav_data = []
    nav = 100.0
    for i in range(1500):
        nav *= (1 + random.gauss(0.0004, 0.012))
        nav_data.append({"date": f"2020-01-{(i % 28)+1:02d}", "nav": round(nav, 4)})

    result = compute_fund_metrics(nav_data, sip_amount=5000, horizon_years=10, goal_amount=1_000_000)
    print("✅ Cousin adapter test:")
    for k, v in result.items():
        print(f"   {k}: {v}")
