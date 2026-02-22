"""
backend/routes/crash_test.py — Crash Test Endpoint
B.L.A.S.T. v1.1 | SIP Analyzer

GET /api/funds/{scheme_code}/crash-test
Returns crash performance data for a fund across 4 historical market downturns.
"""

import sys, os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from tools.fetch_nav_history import get_nav_history
from tools.compute_crash_performance import get_crash_stats

router = APIRouter(prefix="/api/funds", tags=["Crash Test"])


class CrashResult(BaseModel):
    id:                   str
    label:                str
    emoji:                str
    desc:                 str
    fund_had_data:        bool
    drawdown_pct:         Optional[float]
    recovery_return_pct:  Optional[float]
    crash_rating:         str
    crash_label:          str
    crash_color:          str


class CrashTestResponse(BaseModel):
    scheme_code:          str
    crash_results:        list[CrashResult]
    overall_crash_grade:  str
    disclaimer:           str = "Past performance during crashes does not guarantee similar future behavior."


@router.get("/{scheme_code}/crash-test", response_model=CrashTestResponse)
async def crash_test(scheme_code: str):
    """
    Returns how a fund performed during 4 major market crashes:
    COVID 2020, US Rate Hike 2022, GFC 2008, Demonetisation 2016.
    """
    try:
        nav_history = get_nav_history(scheme_code)
        if len(nav_history) < 50:
            raise HTTPException(status_code=400, detail="Insufficient NAV history")

        results = get_crash_stats(nav_history)

        # Overall grade: average of available crash ratings
        grade_map = {"A": 4, "B": 3, "C": 2, "D": 1}
        grade_rev = {4: "A", 3: "B", 2: "C", 1: "D"}
        scores = [grade_map[r["crash_rating"]] for r in results if r["fund_had_data"] and r["crash_rating"] in grade_map]
        overall = grade_rev.get(round(sum(scores) / len(scores)) if scores else 2, "C")

        return CrashTestResponse(
            scheme_code       = scheme_code,
            crash_results     = results,
            overall_crash_grade = overall
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
