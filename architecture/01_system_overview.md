# SIP Analyzer — System Overview SOP
# Architecture Layer 1 | B.L.A.S.T.

## Full Data Flow

```
User (Browser)
    │
    ▼
[Onboarding Questionnaire]  ← age, SIP amount, goal, risk tolerance, horizon
    │
    ▼
FastAPI Backend  (backend/main.py)
    │
    ├── [1] fetch_fund_list.py  →  AMFI NAV text file  →  scheme_codes list
    │
    ├── [2] fetch_nav_history.py  →  mfapi.in  →  NAV history per fund
    │
    ├── [3] cousin_adapter.py  →  Cousin's ML Backend  →  6 metrics per fund:
    │        • annual_returns_pct
    │        • stability_score (0–10)
    │        • risk_level (Low/Moderate/High)
    │        • future_predicted_value (INR)
    │        • best_case_value (INR)
    │        • worst_case_value (INR)
    │        • goal_achievement_probability (0–1)
    │
    ├── [4] compute_blast_score.py  →  Final Score per fund
    │        Score = 0.40×Quant + 0.30×Risk + 0.20×AI + 0.10×Cost
    │
    ├── [5] rank_funds.py  →  Filter by user profile  →  Top 10 list
    │
    └── [6] ai_fund_explainer.py  →  Groq Llama  →  Plain-language explanation
             +
             ai_chatbot.py  →  Groq Llama  →  Conversational responses

    │
    ▼
JSON Response → React Frontend
    ├── TopFundsTable  (ranked 1–10, scores, risk labels)
    ├── PredictionChart  (Recharts area chart: best/worst/expected corpus)
    ├── RiskMeter  (animated gauge)
    └── ChatBot  (floating conversational window)
```

## Component Responsibilities

| Component | Input | Output | Owner |
|-----------|-------|--------|-------|
| `fetch_fund_list.py` | AMFI URL | List of {scheme_code, name, category} | System |
| `fetch_nav_history.py` | scheme_code | [{date, nav}] | System |
| `cousin_adapter.py` | NAV history + user profile | 6 metrics | Cousin to implement |
| `compute_blast_score.py` | 6 metrics + expense_ratio | Final score (0–10) + sub-scores | System |
| `rank_funds.py` | All scores + user profile | Top 10 funds | System |
| `ai_fund_explainer.py` | Fund data + score | AI explanation JSON | System (Groq) |
| `ai_chatbot.py` | Message history + user profile | AI response | System (Groq) |

## Edge Cases & Rules
- If NAV history < 1 year: exclude fund from ranking
- If cousin adapter fails: return error to frontend, do not fall back to fake data
- Groq rate limit: 30 req/min on free tier — add 1 second delay between batch calls
- AMFI NAV file updates daily at ~6 PM IST — cache fund list for 24 hours in `.tmp/`
