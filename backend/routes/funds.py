"""
backend/routes/funds.py — Fund Ranking Endpoints
B.L.A.S.T. System | SIP Analyzer
"""

import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))

from fastapi import APIRouter, HTTPException, Query
from backend.schemas import UserProfile, TopFundsResponse, SimulationResponse
from tools.rank_funds import get_top_funds
from tools.fetch_nav_history import get_nav_history
from tools.cousin_adapter import compute_fund_metrics
from tools.fetch_fund_list import get_fund_list

router = APIRouter(prefix="/api/funds", tags=["Funds"])


@router.get("/search")
async def search_funds(
    q: str = Query(..., min_length=2, description="Fund name, AMC, or category keyword"),
    limit: int = Query(20, ge=1, le=50),
):
    """
    Instant fund search across AMFI fund universe.
    Reads from the 24-hour local cache — no extra network calls.
    Returns scheme_code, name, AMC, category, NAV, nav_date.
    """
    if not q.strip():
        return {"results": [], "total": 0}

    all_funds = get_fund_list()
    q_lower = q.strip().lower()

    # Score matches: name match scores higher than AMC / category
    scored = []
    for f in all_funds:
        name     = f.get("scheme_name", "").lower()
        amc      = f.get("amc", "").lower()
        category = f.get("category", "").lower()

        if q_lower in name:
            scored.append((0, f))       # name match — top priority
        elif q_lower in amc:
            scored.append((1, f))       # AMC match
        elif q_lower in category:
            scored.append((2, f))       # category match

    # Sort by priority then alphabetically within each tier
    scored.sort(key=lambda x: (x[0], x[1].get("scheme_name", "")))
    results = [f for _, f in scored[:limit]]

    return {"results": results, "total": len(scored)}


@router.post("/top10", response_model=TopFundsResponse)
async def get_top_10_funds(profile: UserProfile):
    """
    Main endpoint: Returns top 50 ranked funds personalized to user profile.
    Runs full pipeline: cousin_filter → NAV history → cousin metrics →
    trend enrichment (30d/90d/1Y) → BLAST score → AI (top 15) + heuristic (16–50).
    """
    try:
        user_dict = profile.model_dump()
        user_dict["risk_tolerance"] = profile.risk_tolerance.capitalize()

        ranked_funds = get_top_funds(user_dict, max_funds_to_analyze=50, top_n=50)

        return TopFundsResponse(
            user_profile=profile,
            funds=ranked_funds
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis pipeline error: {str(e)}")


@router.get("/{scheme_code}/simulate", response_model=SimulationResponse)
async def simulate_fund(
    scheme_code:   str,
    sip_amount:    float = Query(5000, ge=500),
    horizon_years: int   = Query(10, ge=1, le=40),
    goal_amount:   float = Query(None)
):
    """
    Returns prediction chart data for a specific fund:
    year-by-year expected / best-case / worst-case corpus values.
    """
    try:
        nav_history = get_nav_history(scheme_code)
        if len(nav_history) < 252:
            raise HTTPException(status_code=400, detail="Insufficient NAV history for this fund")

        metrics = compute_fund_metrics(nav_history, sip_amount, horizon_years, goal_amount)

        # Build year-by-year chart data
        import math
        annual_return   = metrics["annual_returns_pct"] / 100
        annual_best     = annual_return * 1.5
        annual_worst    = max(0.02, annual_return * 0.5)
        monthly_rates   = {
            "expected": annual_return / 12,
            "best":     annual_best / 12,
            "worst":    annual_worst / 12,
        }

        chart_data = []
        for year in range(1, horizon_years + 1):
            n = year * 12
            row = {"year": year}
            for key, r in monthly_rates.items():
                if r > 0:
                    fv = sip_amount * (((1 + r) ** n - 1) / r) * (1 + r)
                else:
                    fv = sip_amount * n
                row[key] = round(fv, 0)
            chart_data.append(row)

        # Get scheme name from nav_history metadata (using scheme_code)
        scheme_name = f"Fund {scheme_code}"  # Will be enriched by frontend

        return SimulationResponse(
            scheme_code       = scheme_code,
            scheme_name       = scheme_name,
            monthly_sip       = sip_amount,
            horizon_years     = horizon_years,
            expected_corpus   = metrics["future_predicted_value"],
            best_case_corpus  = metrics["best_case_value"],
            worst_case_corpus = metrics["worst_case_value"],
            goal_probability  = metrics["goal_achievement_probability"],
            chart_data        = chart_data
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
