"""
Tool: compute_blast_score.py
Layer 3 — Scoring Engine | B.L.A.S.T.

Computes the 4-component BLAST Final Score for a fund.
Formula (from gemini.md / architecture/03_scoring_sop.md):
  Final = 0.40×Quant + 0.30×Risk + 0.20×AI + 0.10×Cost

Usage:
    from tools.compute_blast_score import compute_blast_score
    score = compute_blast_score(metrics, expense_ratio, ai_quality_score)
"""

from dataclasses import dataclass
from typing import Literal


@dataclass
class BLASTScore:
    final_score:        float
    quant_score:        float
    risk_score:         float
    ai_quality_score:   float
    cost_score:         float
    risk_label:         str
    volatility_tier:    str


def _compute_quant_score(annual_returns_pct: float, stability_score: float) -> float:
    """40% weight. Returns 0–10."""
    # Cap returns at 30% to prevent outlier distortion
    capped_returns = min(annual_returns_pct, 30.0)
    return_score   = (capped_returns / 30.0) * 6.0         # max 6 pts from returns
    stability_pts  = (stability_score / 10.0) * 4.0        # max 4 pts from stability
    return round(min(10.0, return_score + stability_pts), 2)


def _compute_risk_score(
    risk_level: Literal["Low", "Moderate", "High"],
    goal_achievement_probability: float
) -> float:
    """30% weight. Returns 0–10."""
    risk_map   = {"Low": 10.0, "Moderate": 6.0, "High": 3.0}
    risk_pts   = risk_map.get(risk_level, 5.0)
    goal_pts   = goal_achievement_probability * 10.0        # 0–10
    return round(0.5 * risk_pts + 0.5 * goal_pts, 2)


def _compute_cost_score(expense_ratio: float) -> float:
    """10% weight. Returns 0–10. Lower expense ratio → higher score."""
    # 0.05% ER → ~9.5, 0.5% ER → 5, 1.0% ER → 0
    score = max(0.0, 10.0 - (expense_ratio / 0.1))
    return round(min(10.0, score), 2)


def _risk_label_from_score(risk_score: float) -> str:
    if risk_score >= 7.0:
        return "Low"
    elif risk_score >= 4.5:
        return "Moderate"
    else:
        return "High"


def _volatility_tier(quant_score: float) -> str:
    if quant_score >= 7.5:
        return "High Growth"
    elif quant_score >= 5.0:
        return "Balanced"
    else:
        return "Conservative"


def compute_blast_score(
    metrics: dict,
    expense_ratio: float,
    ai_quality_score: float = 5.0   # default neutral if AI layer unavailable
) -> BLASTScore:
    """
    Computes full BLAST score from cousin's metrics + expense ratio + AI score.

    Args:
        metrics:          Output dict from cousin_adapter.compute_fund_metrics()
        expense_ratio:    Fund expense ratio as percentage (e.g. 0.42)
        ai_quality_score: 0–10 score from ai_fund_explainer (default 5)

    Returns: BLASTScore dataclass
    """
    quant = _compute_quant_score(
        metrics["annual_returns_pct"],
        metrics["stability_score"]
    )
    risk  = _compute_risk_score(
        metrics["risk_level"],
        metrics["goal_achievement_probability"]
    )
    cost  = _compute_cost_score(expense_ratio)

    final = round(
        0.40 * quant +
        0.30 * risk  +
        0.20 * ai_quality_score +
        0.10 * cost,
        2
    )

    return BLASTScore(
        final_score       = final,
        quant_score       = quant,
        risk_score        = risk,
        ai_quality_score  = round(ai_quality_score, 2),
        cost_score        = cost,
        risk_label        = _risk_label_from_score(risk),
        volatility_tier   = _volatility_tier(quant)
    )


if __name__ == "__main__":
    # Test
    sample_metrics = {
        "annual_returns_pct":           18.5,
        "stability_score":              7.2,
        "risk_level":                   "Moderate",
        "future_predicted_value":       2_500_000,
        "best_case_value":              3_800_000,
        "worst_case_value":             1_200_000,
        "goal_achievement_probability": 0.74,
    }
    score = compute_blast_score(sample_metrics, expense_ratio=0.42, ai_quality_score=7.5)
    print("✅ BLAST Score test:")
    print(f"   Final Score:    {score.final_score}/10")
    print(f"   Quant Score:    {score.quant_score}/10  (40%)")
    print(f"   Risk Score:     {score.risk_score}/10  (30%)")
    print(f"   AI Score:       {score.ai_quality_score}/10  (20%)")
    print(f"   Cost Score:     {score.cost_score}/10  (10%)")
    print(f"   Risk Label:     {score.risk_label}")
    print(f"   Volatility:     {score.volatility_tier}")
