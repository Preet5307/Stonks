"""
tools/rank_funds.py
Layer 3 — Scoring & Research Engine | B.L.A.S.T.

Full pipeline:
  cousin_filter → NAV history → cousin metrics → trend enrichment
  → BLAST score → risk filter → sort → AI (top 15) + heuristic (16–50) → return all 50

Cousin integration point: tools/cousin_filter.py → _cousin_get_funds()
"""

import time
import math
import json
import statistics
from pathlib import Path
from typing import Optional

from tools.cousin_filter       import get_fund_pool
from tools.fetch_nav_history   import get_nav_history
from tools.cousin_adapter      import compute_fund_metrics
from tools.compute_blast_score import compute_blast_score
from tools.ai_fund_explainer   import explain_fund

# How many funds get full Groq AI analysis (rest get fast heuristic)
AI_CUTOFF = 15

# Default expense ratio until we have per-fund data
DEFAULT_EXPENSE_RATIO = 0.5


# ---------------------------------------------------------------------------
# Recent-trend enrichment: compute 30d / 90d / 1Y rolling returns from NAV
# ---------------------------------------------------------------------------
def _compute_trend(nav_history: list[dict]) -> dict:
    """
    Returns recent rolling returns (%) for the fund.
    nav_history is oldest-first list of {date, nav}.
    Uses trading-day approximations: 22d = 1mo, 63d = 3mo, 252d = 1yr.
    """
    navs = [r["nav"] for r in nav_history]
    n    = len(navs)

    def _pct(days: int) -> Optional[float]:
        if n > days:
            old, new = navs[-(days + 1)], navs[-1]
            if old > 0:
                return round((new / old - 1) * 100, 2)
        return None

    ret_30d = _pct(22)
    ret_90d = _pct(63)
    ret_1y  = _pct(252)

    # Trend score (0–10): rewards positive recent momentum
    # Based on 30d performance (most recent signal)
    if ret_30d is None:
        trend_score = 5.0
    else:
        # 0% → 5.0, +5% → 7.5, -5% → 2.5, capped at [0, 10]
        trend_score = round(max(0.0, min(10.0, 5.0 + ret_30d * 0.5)), 2)

    return {
        "ret_30d":      ret_30d,
        "ret_90d":      ret_90d,
        "ret_1y":       ret_1y,
        "trend_score":  trend_score,
    }


# ---------------------------------------------------------------------------
# Fast heuristic explanation (no API call, used for ranks 16–50)
# ---------------------------------------------------------------------------
def _heuristic_explanation(fund_data: dict) -> dict:
    """
    Generates a rule-based AI explanation without calling Groq.
    Uses the fund's metrics to write templated but accurate copy.
    """
    ret  = fund_data["annual_returns_pct"]
    risk = fund_data["risk_label"]
    stab = fund_data["stability_score"]
    prob = fund_data["goal_achievement_probability"]
    cat  = fund_data.get("category", "Equity")

    # Quality score derived from BLAST sub-scores
    q_score = round((fund_data["quant_score"] + fund_data["risk_score"]) / 2, 1)

    strength1 = f"{ret:.1f}% historical CAGR with a stability score of {stab:.1f}/10"
    strength2 = "Direct plan with lower expense ratio than regular counterpart"
    if stab >= 7:
        strength2 = "High stability — consistent NAV progression with low drawdown"
    elif ret >= 15:
        strength2 = "Above-average long-term return vs category peers"

    weakness1 = "Past performance does not guarantee future results"
    weakness2 = f"{risk} risk profile — suitable only if risk tolerance matches"

    return {
        "ai_quality_score":      q_score,
        "summary":               (
            f"{cat} fund with {ret:.1f}% historical CAGR. "
            f"Stability score of {stab:.1f}/10 and {prob*100:.0f}% goal-achievement probability."
        ),
        "strengths":             [strength1, strength2],
        "weaknesses":            [weakness1, weakness2],
        "who_should_invest":     f"Investors with {risk.lower()} risk appetite seeking {cat.lower()} exposure.",
        "who_should_avoid":      "Those with shorter horizons or capital-preservation requirements.",
        "realistic_expectation": (
            f"Based on historical data, this fund may deliver {ret*0.7:.1f}%–{ret*1.3:.1f}% "
            "annualised returns over a full market cycle. Not guaranteed."
        ),
    }


# ---------------------------------------------------------------------------
# Risk filter
# ---------------------------------------------------------------------------
def _matches_user_risk(risk_label: str, user_risk: str) -> bool:
    order = {"Low": 0, "Moderate": 1, "High": 2}
    return order.get(risk_label, 1) <= order.get(user_risk.capitalize(), 1) + 1


# ---------------------------------------------------------------------------
# MAIN PIPELINE
# ---------------------------------------------------------------------------
def get_top_funds(
    user_profile:         dict,
    max_funds_to_analyze: int = 50,
    top_n:                int = 50,
) -> list[dict]:
    """
    Full research & ranking pipeline. Returns all `top_n` funds sorted by
    final_score descending. Each fund dict includes trend metrics (ret_30d,
    ret_90d, ret_1y) and an AI/ heuristic explanation.

    Args:
        user_profile:         {age, sip_amount, goal, risk_tolerance, horizon_years}
        max_funds_to_analyze: cap (passed from API, default 50)
        top_n:                how many to return after sorting (default 50)
    """
    sip_amount    = float(user_profile.get("sip_amount",    5000))
    horizon_years = int(user_profile.get("horizon_years",   10))
    goal_amount   = user_profile.get("goal_amount")
    user_risk     = user_profile.get("risk_tolerance", "Moderate").capitalize()
    user_goal     = user_profile.get("goal",           "wealth").lower()

    print(f"\n📊 B.L.A.S.T. Pipeline | goal={user_goal} | risk={user_risk} | SIP=₹{sip_amount:,.0f}/mo")

    # ── Step 1: Get fund pool (cousin's code or placeholder) ─────────────────
    fund_pool = get_fund_pool(user_profile)
    if not fund_pool:
        raise RuntimeError("cousin_filter returned an empty pool — check AMFI connection")

    # Cap at max_funds_to_analyze
    fund_pool = fund_pool[:max_funds_to_analyze]
    print(f"   Analysing {len(fund_pool)} funds …")

    results = []

    for i, fund in enumerate(fund_pool):
        scheme_code = fund["scheme_code"]
        scheme_name = fund["scheme_name"]

        try:
            # ── Step 2: NAV history ───────────────────────────────────────────
            nav_history = get_nav_history(scheme_code)
            if len(nav_history) < 252:
                continue   # Need at least 1 year of data

            # ── Step 3: Cousin's metric engine (placeholder until his code) ──
            metrics = compute_fund_metrics(nav_history, sip_amount, horizon_years, goal_amount)

            # ── Step 4: Recent trend enrichment ──────────────────────────────
            trend = _compute_trend(nav_history)

            # ── Step 5: BLAST score (AI score neutral=5 at this stage) ───────
            blast = compute_blast_score(metrics, DEFAULT_EXPENSE_RATIO, ai_quality_score=5.0)

            # ── Step 6: Risk filter ───────────────────────────────────────────
            if not _matches_user_risk(blast.risk_label, user_risk):
                continue

            results.append({
                # Identity
                "rank":        0,
                "scheme_code": scheme_code,
                "scheme_name": scheme_name,
                "category":    fund.get("category", ""),
                "amc":         fund.get("amc", ""),
                "nav":         fund.get("nav"),
                "nav_date":    fund.get("nav_date", ""),
                # BLAST scores
                "final_score":      blast.final_score,
                "quant_score":      blast.quant_score,
                "risk_score":       blast.risk_score,
                "ai_quality_score": blast.ai_quality_score,
                "cost_score":       blast.cost_score,
                "risk_label":       blast.risk_label,
                "volatility_tier":  blast.volatility_tier,
                # Cousin metrics
                "annual_returns_pct":           metrics["annual_returns_pct"],
                "stability_score":              metrics["stability_score"],
                "future_predicted_value":       metrics["future_predicted_value"],
                "best_case_value":              metrics["best_case_value"],
                "worst_case_value":             metrics["worst_case_value"],
                "goal_achievement_probability": metrics["goal_achievement_probability"],
                # Trend enrichment
                "ret_30d":     trend["ret_30d"],
                "ret_90d":     trend["ret_90d"],
                "ret_1y":      trend["ret_1y"],
                "trend_score": trend["trend_score"],
                # AI explanation (filled below)
                "ai_explanation": None,
            })

            if i % 10 == 0 and i > 0:
                time.sleep(0.3)   # polite rate-limit on mfapi.in

        except Exception as e:
            print(f"   ⚠️ Skipping {scheme_name} ({scheme_code}): {e}")
            continue

    # ── Step 7: Initial sort by BLAST score ──────────────────────────────────
    results.sort(key=lambda x: x["final_score"], reverse=True)
    top = results[:top_n]

    print(f"\n   {len(top)} funds scored. Running AI explanations (top {AI_CUTOFF} full, rest heuristic) …")

    # ── Step 8: AI explanations ───────────────────────────────────────────────
    for idx, fund_data in enumerate(top):
        try:
            metrics_for_ai = {
                "annual_returns_pct":           fund_data["annual_returns_pct"],
                "stability_score":              fund_data["stability_score"],
                "risk_level":                   fund_data["risk_label"],
                "goal_achievement_probability": fund_data["goal_achievement_probability"],
            }
            from tools.compute_blast_score import BLASTScore
            mock_blast = BLASTScore(
                fund_data["final_score"], fund_data["quant_score"], fund_data["risk_score"],
                fund_data["ai_quality_score"], fund_data["cost_score"],
                fund_data["risk_label"], fund_data["volatility_tier"]
            )

            if idx < AI_CUTOFF:
                # Full Groq AI analysis
                ai_result = explain_fund(
                    fund_data["scheme_name"], fund_data["category"],
                    metrics_for_ai, mock_blast, DEFAULT_EXPENSE_RATIO, user_profile
                )
                time.sleep(0.8)   # Groq free-tier rate limit buffer
            else:
                # Fast heuristic — no API call
                ai_result = _heuristic_explanation(fund_data)

            fund_data["ai_explanation"]   = ai_result
            fund_data["ai_quality_score"] = ai_result.get("ai_quality_score", 5.0)

            # Recompute final score with real/heuristic AI score
            updated = compute_blast_score(metrics_for_ai, DEFAULT_EXPENSE_RATIO,
                                          ai_result.get("ai_quality_score", 5.0))
            fund_data["final_score"] = updated.final_score

        except Exception as e:
            print(f"   ⚠️ Explanation failed for {fund_data['scheme_name']}: {e}")
            fund_data["ai_explanation"] = _heuristic_explanation(fund_data)

    # ── Step 9: Final sort + assign ranks ────────────────────────────────────
    top.sort(key=lambda x: x["final_score"], reverse=True)
    for i, fund_data in enumerate(top):
        fund_data["rank"] = i + 1

    print(f"\n✅ Pipeline complete — {len(top)} funds ranked and research-enriched.")
    return top


# ---------------------------------------------------------------------------
# CLI quick test
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    profile = {
        "age": 28, "sip_amount": 5000, "goal": "wealth",
        "risk_tolerance": "Moderate", "horizon_years": 10,
    }
    top_funds = get_top_funds(profile, max_funds_to_analyze=10, top_n=10)
    print("\n🏆 TOP FUNDS (CLI test):")
    for f in top_funds:
        trend = f"30d:{f['ret_30d']:+.1f}%" if f["ret_30d"] else ""
        print(
            f"  #{f['rank']:2d} {f['scheme_name'][:50]:<50} "
            f"| Score:{f['final_score']:.1f} "
            f"| Risk:{f['risk_label']:<8} "
            f"| CAGR:{f['annual_returns_pct']:.1f}% "
            f"| {trend}"
        )
