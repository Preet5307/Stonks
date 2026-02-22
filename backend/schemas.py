"""
backend/schemas.py — Pydantic Data Models
B.L.A.S.T. System | SIP Analyzer

All request/response shapes must match gemini.md schemas.
"""

from pydantic import BaseModel, Field
from typing import Optional, Literal, List


# ── Onboarding ────────────────────────────────────────────────────────────────

class UserProfile(BaseModel):
    age:            int   = Field(..., ge=18, le=80,       description="User age")
    sip_amount:     float = Field(..., ge=500, le=1_000_000, description="Monthly SIP in INR")
    goal:           Literal["retirement", "house", "education", "wealth", "tax_saving"]
    risk_tolerance: Literal["conservative", "moderate", "aggressive"]
    horizon_years:  int   = Field(..., ge=1, le=40,        description="Investment horizon")
    goal_amount:    Optional[float] = Field(None,          description="Target corpus in INR")
    income_stability: Optional[Literal["stable", "variable", "business"]] = "stable"
    has_emergency_fund: Optional[bool] = True


# ── Fund Data ─────────────────────────────────────────────────────────────────

class AIExplanation(BaseModel):
    summary:              str
    strengths:            List[str]
    weaknesses:           List[str]
    who_should_invest:    str
    who_should_avoid:     str
    realistic_expectation:str


class RankedFund(BaseModel):
    rank:                          int
    scheme_code:                   str
    scheme_name:                   str
    category:                      str
    amc:                           str
    nav:                           Optional[float]  = None
    nav_date:                      Optional[str]    = None
    # BLAST Scores
    final_score:                   float
    quant_score:                   float
    risk_score:                    float
    ai_quality_score:              float
    cost_score:                    float
    risk_label:                    Literal["Low", "Moderate", "High"]
    volatility_tier:               str
    # Cousin metrics
    annual_returns_pct:            float
    stability_score:               float
    future_predicted_value:        float
    best_case_value:               float
    worst_case_value:              float
    goal_achievement_probability:  float
    # Trend enrichment (recent rolling returns)
    ret_30d:                       Optional[float]  = None   # 30-day return %
    ret_90d:                       Optional[float]  = None   # 90-day return %
    ret_1y:                        Optional[float]  = None   # 1-year return %
    trend_score:                   Optional[float]  = None   # 0–10 momentum score
    # AI
    ai_explanation:                Optional[AIExplanation] = None


class TopFundsResponse(BaseModel):
    user_profile: UserProfile
    funds:        List[RankedFund]
    disclaimer:   str = (
        "⚠️ This analysis is based on historical data and is for informational purposes only. "
        "It does not constitute financial advice. We are not SEBI registered investment advisors. "
        "Past performance does not guarantee future returns. Please consult a SEBI-registered advisor. "
        "Top 15 funds include full AI analysis; remaining funds use heuristic explanations."
    )


# ── Simulation ────────────────────────────────────────────────────────────────

class SimulationResponse(BaseModel):
    scheme_code:        str
    scheme_name:        str
    monthly_sip:        float
    horizon_years:      int
    expected_corpus:    float
    best_case_corpus:   float
    worst_case_corpus:  float
    goal_probability:   float
    chart_data:         List[dict]   # [{year: int, expected: float, best: float, worst: float}]
    disclaimer:         str = "Past performance does not guarantee future returns."


# ── Chat ──────────────────────────────────────────────────────────────────────

class ChatMessage(BaseModel):
    role:    Literal["user", "assistant"]
    content: str

class ChatRequest(BaseModel):
    message:      str
    history:      List[ChatMessage] = []
    user_profile: Optional[UserProfile] = None
    top_fund:     Optional[dict]        = None

class ChatResponse(BaseModel):
    reply:          str
    updated_history: List[ChatMessage]
    disclaimer:     str = "This is not financial advice. Past performance does not guarantee future returns."
