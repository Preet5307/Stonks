"""
backend/routes/simulate.py — SIP Corpus Projection Endpoint
B.L.A.S.T. System | SIP Analyzer v1.1

POST /api/simulate
Body: { sip_amount, years, rate }
Returns: year-by-year best / expected / worst corpus projections
"""

from fastapi import APIRouter
from pydantic import BaseModel, Field

router = APIRouter(prefix="/api", tags=["Simulate"])


class SimulateRequest(BaseModel):
    sip_amount: float = Field(..., gt=0,  description="Monthly SIP in INR")
    years:      int   = Field(..., ge=1, le=40, description="Investment horizon in years")
    rate:       float = Field(..., ge=1, le=50, description="Expected annual return %")


class YearlyPoint(BaseModel):
    year:     int
    best:     float
    expected: float
    worst:    float
    invested: float   # cumulative invested capital


class SimulateResponse(BaseModel):
    yearly:   list[YearlyPoint]
    summary:  dict
    invested: float


def _calc_corpus(sip: float, months: int, annual_rate: float) -> float:
    """Future value of a monthly SIP at a given annual rate."""
    if annual_rate <= 0:
        return sip * months
    r = annual_rate / 100 / 12
    return sip * (((1 + r) ** months - 1) / r) * (1 + r)


@router.post("/simulate", response_model=SimulateResponse)
async def simulate(req: SimulateRequest):
    """
    Given SIP amount, years, and expected annual return %,
    compute year-by-year corpus for best / expected / worst scenarios.

    Volatility band: ±4% around the expected rate.
    """
    best_rate  = req.rate + 4.0
    worst_rate = max(1.0, req.rate - 4.0)

    yearly = []
    for y in range(1, req.years + 1):
        months   = y * 12
        invested = req.sip_amount * months
        yearly.append(YearlyPoint(
            year     = y,
            best     = round(_calc_corpus(req.sip_amount, months, best_rate),  2),
            expected = round(_calc_corpus(req.sip_amount, months, req.rate),   2),
            worst    = round(_calc_corpus(req.sip_amount, months, worst_rate), 2),
            invested = round(invested, 2),
        ))

    total_invested = req.sip_amount * req.years * 12

    return SimulateResponse(
        yearly  = yearly,
        invested= round(total_invested, 2),
        summary = {
            "best":     round(_calc_corpus(req.sip_amount, req.years * 12, best_rate),  2),
            "expected": round(_calc_corpus(req.sip_amount, req.years * 12, req.rate),   2),
            "worst":    round(_calc_corpus(req.sip_amount, req.years * 12, worst_rate), 2),
            "invested": round(total_invested, 2),
            "best_gain_pct":  round((_calc_corpus(req.sip_amount, req.years * 12, best_rate) / total_invested - 1) * 100, 1),
            "exp_gain_pct":   round((_calc_corpus(req.sip_amount, req.years * 12, req.rate) / total_invested - 1) * 100, 1),
            "worst_gain_pct": round((_calc_corpus(req.sip_amount, req.years * 12, worst_rate) / total_invested - 1) * 100, 1),
        }
    )
