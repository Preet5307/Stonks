"""
Tool: ai_fund_explainer.py
Layer 3 — AI Layer | B.L.A.S.T.

Calls Groq Llama to generate a plain-language explanation of a fund
and returns an AI quality score (0–10) + human-readable insights.

Usage:
    from tools.ai_fund_explainer import explain_fund
    result = explain_fund(fund_name, metrics, blast_score)
"""

import os
import json
from pathlib import Path
from typing import Optional

try:
    from groq import Groq
except ImportError:
    raise ImportError("Run: pip install groq")

# Load .env
env_path = Path(__file__).parent.parent / ".env"
if env_path.exists():
    for line in env_path.read_text().splitlines():
        if "=" in line and not line.startswith("#"):
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip())

GROQ_API_KEY = os.environ.get("GROQ_API_KEY", "")
GROQ_MODEL   = os.environ.get("GROQ_MODEL", "llama-3.3-70b-versatile")


def explain_fund(
    fund_name:     str,
    category:      str,
    metrics:       dict,   # from cousin_adapter
    blast_score:   object, # BLASTScore dataclass
    expense_ratio: float,
    user_profile:  Optional[dict] = None
) -> dict:
    """
    Generate AI explanation + quality score for a fund.

    Returns:
    {
        "ai_quality_score": float (0–10),
        "summary": str,
        "strengths": [str, str],
        "weaknesses": [str, str],
        "who_should_invest": str,
        "who_should_avoid": str,
        "realistic_expectation": str
    }
    """
    client = Groq(api_key=GROQ_API_KEY)

    user_ctx = ""
    if user_profile:
        user_ctx = f"""
User Profile:
- Age: {user_profile.get('age', 'N/A')}
- SIP Amount: ₹{user_profile.get('sip_amount', 'N/A')}/month
- Goal: {user_profile.get('goal', 'N/A')}
- Risk Tolerance: {user_profile.get('risk_tolerance', 'N/A')}
- Horizon: {user_profile.get('horizon_years', 'N/A')} years
"""

    prompt = f"""You are a SEBI-compliant mutual fund analyst. Analyze the following fund and return ONLY valid JSON.

Fund: {fund_name}
Category: {category}
Expense Ratio: {expense_ratio}%

Performance Data:
- Annual Returns: {metrics['annual_returns_pct']}%
- Stability Score: {metrics['stability_score']}/10
- Risk Level: {metrics['risk_level']}
- Goal Achievement Probability: {metrics['goal_achievement_probability']*100:.1f}%
- BLAST Final Score: {blast_score.final_score}/10
{user_ctx}

Return ONLY this JSON (no markdown, no explanation):
{{
  "ai_quality_score": <number 0-10, your assessment of fund quality>,
  "summary": "<2 sentence fund overview in simple language>",
  "strengths": ["<strength 1>", "<strength 2>"],
  "weaknesses": ["<weakness 1>", "<weakness 2>"],
  "who_should_invest": "<1 sentence>",
  "who_should_avoid": "<1 sentence>",
  "realistic_expectation": "<1 sentence with range, using past-performance disclaimer>"
}}"""

    try:
        response = client.chat.completions.create(
            model=GROQ_MODEL,
            messages=[
                {"role": "system", "content": "You are a financial analyst. Always return valid JSON only."},
                {"role": "user",   "content": prompt}
            ],
            max_tokens=500,
            temperature=0.4
        )
        content = response.choices[0].message.content.strip()
        # Strip markdown code fences if present
        if content.startswith("```"):
            content = content.split("```")[1]
            if content.startswith("json"):
                content = content[4:]
        return json.loads(content)

    except (json.JSONDecodeError, Exception) as e:
        # Self-annealing fallback — log and return defaults
        print(f"⚠️ AI explainer error for {fund_name}: {e}")
        return {
            "ai_quality_score":    5.0,
            "summary":             f"{fund_name} is a {category} fund with {metrics['annual_returns_pct']}% historical returns.",
            "strengths":           ["Consistent historical performance", "Managed expense ratio"],
            "weaknesses":          ["Past performance may not continue", "Market risk applies"],
            "who_should_invest":   "Investors seeking long-term wealth creation with appropriate risk tolerance.",
            "who_should_avoid":    "Those needing capital guaranteed returns or very short investment horizons.",
            "realistic_expectation": "Based on historical data, returns may range between best and worst case projections. This is not guaranteed."
        }


if __name__ == "__main__":
    from tools.compute_blast_score import BLASTScore
    sample_metrics = {
        "annual_returns_pct": 18.5,
        "stability_score": 7.2,
        "risk_level": "Moderate",
        "future_predicted_value": 2500000,
        "best_case_value": 3800000,
        "worst_case_value": 1200000,
        "goal_achievement_probability": 0.74,
    }
    mock_score = BLASTScore(7.8, 7.9, 6.5, 7.5, 5.8, "Moderate", "Balanced")
    result = explain_fund("Mirae Asset Large Cap Fund", "Large Cap", sample_metrics, mock_score, 0.42)
    print("✅ AI Explainer test:")
    print(json.dumps(result, indent=2))
