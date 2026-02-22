# 📜 gemini.md — Project Constitution
> **This file is LAW. Never override rules here without explicit approval.**
> Last updated: 2026-02-21

---

## 🎯 Project Identity
**Project Name:** SIP Analyzer — AI-Powered Mutual Fund Intelligence Platform
**Domain:** Fintech / Personal Finance / India
**Status:** 🟢 BLUEPRINT CONFIRMED — Ready for Architect Phase

## 🗝️ Confirmed Discovery Answers

| # | Question | Answer |
|---|----------|--------|
| Q1 | North Star | Show top 10 ranked funds personalised to user's onboarding answers |
| Q2 | LLM | Groq Llama — key stored in `.env`. Local deployment first. |
| Q3 | Data Source | mfapi.in (free, unofficial) + AMFI daily NAV. Cousin's backend provides: annual returns, stability score, risk level, future predicted value, best/worst case, goal prob. |
| Q4 | Delivery | Ranked table of top 10 funds + prediction chart + chatbot message |
| Q5 | Behavior | LLM called for every chatbot response. Target: all investors (first-timers + experienced, middle class + rich). No extra Do-Nots beyond SEBI. |

---

## ⚠️ Behavioral Rules (Invariants)

1. **Legal Disclaimer ALWAYS present** — site is NOT SEBI registered. Never say "Buy this fund."
2. **Language tone** — Human, simple, trust-building. No jargon without explanation.
3. **Data sourcing only** — No fabricated NAV data. All metrics computed from real data only.
4. **Prediction language** — Always probabilistic ("expected," "based on historical data"). Never guarantees.
5. **Score formula is FIXED:**
   - 40% Quant Performance Score (from cousin's backend: annual returns, stability score, risk level)
   - 30% Risk Stability Score (from cousin's backend: risk level, downside risk)
   - 20% AI Fund Quality Score (Groq Llama analysis)
   - 10% Cost Efficiency Score (expense ratio from AMFI/mfapi.in)
6. **No direct broker recommendations** — Affiliate links must be clearly disclosed.
7. **LLM called for every chatbot response** — no static scripts for the chatbot.
8. **Audience** — Suitable for complete beginners AND experienced investors. Language must auto-adapt.
9. **Top 10 ranking** — Primary UI output. Ranked by Final Score (0–10).

---

## 📐 Data Schemas (Pending Discovery Confirmation)

### 🔵 Input Schema — User Profile
```json
{
  "user_id": "string (uuid)",
  "age": "integer",
  "monthly_sip_amount": "number (INR)",
  "investment_horizon_years": "integer",
  "goal_type": "enum: [retirement, house, education, wealth, emergency]",
  "risk_tolerance": "enum: [conservative, moderate, aggressive]",
  "income_stability": "enum: [stable, variable, business]",
  "has_emergency_fund": "boolean"
}
```

### 🟢 Input Schema — Fund Raw Data
```json
{
  "scheme_code": "string",
  "scheme_name": "string",
  "amfi_code": "string",
  "category": "string",
  "sub_category": "string",
  "aum_crore": "number",
  "expense_ratio": "number",
  "fund_manager": "string",
  "nav_history": [
    { "date": "YYYY-MM-DD", "nav": "number" }
  ],
  "portfolio_holdings": [
    { "stock": "string", "sector": "string", "weight_pct": "number" }
  ]
}
```

### 🟠 Output Schema — Computed Fund Metrics
```json
{
  "scheme_code": "string",
  "scheme_name": "string",
  "cagr_1y": "number",
  "cagr_3y": "number",
  "cagr_5y": "number",
  "rolling_return_3y": "number",
  "rolling_return_5y": "number",
  "std_deviation": "number",
  "sharpe_ratio": "number",
  "sortino_ratio": "number",
  "beta": "number",
  "alpha": "number",
  "max_drawdown": "number",
  "downside_deviation": "number",
  "consistency_score": "number",
  "expense_impact_score": "number"
}
```

### 🔴 Output Schema — Final Fund Score & Recommendation
```json
{
  "scheme_code": "string",
  "scheme_name": "string",
  "final_score": "number (0-10)",
  "quant_score": "number (0-10)",
  "risk_stability_score": "number (0-10)",
  "ai_quality_score": "number (0-10)",
  "cost_efficiency_score": "number (0-10)",
  "risk_label": "enum: [Low, Moderate, High]",
  "volatility_level": "string",
  "expected_5y_corpus": "number (INR)",
  "downside_risk_pct": "number",
  "prediction": {
    "expected_return": "number",
    "best_case_return": "number",
    "worst_case_return": "number",
    "goal_achievement_probability": "number (0-1)"
  },
  "ai_explanation": {
    "summary": "string",
    "strengths": ["string"],
    "weaknesses": ["string"],
    "who_should_invest": "string",
    "who_should_avoid": "string",
    "realistic_expectation": "string"
  }
}
```

---

## 🏗️ Architectural Invariants

- **Backend:** Python (FastAPI) — all computation server-side
- **Frontend:** React.js + Tailwind CSS + Recharts
- **Database:** PostgreSQL (persistent) + Redis (caching)
- **Data Sources:** AMFI India API, NSE/BSE historical data
- **AI Layer:** LLM API (to be confirmed in Discovery)
- **Prediction Engine:** Monte Carlo Simulation + ARIMA
- **File structure follows B.L.A.S.T. ANT 3-layer architecture**

---

## 🔐 Environment Variables (Pending Link Phase)
```
AMFI_BASE_URL=https://www.amfiindia.com/spages/NAVAll.txt
MFAPI_BASE_URL=https://api.mfapi.in/mf
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=llama-3.3-70b-versatile
RISK_FREE_RATE=0.071
```

> ⚠️ **Note:** PostgreSQL and Redis deferred until cloud deployment. Phase 1–4 uses flat JSON files cached in `.tmp/`.

---

## 📋 Maintenance Log
| Date | Change | Author |
|------|--------|--------|
| 2026-02-21 | Initial constitution created — B.L.A.S.T. Protocol 0 | System Pilot |
