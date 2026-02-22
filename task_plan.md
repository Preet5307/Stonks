# 📋 task_plan.md — SIP Analyzer Project Plan
> B.L.A.S.T. System | Last updated: 2026-02-21

---

## 🎯 Goal
Build a full-stack AI-powered Mutual Fund Intelligence Platform for Indian SIP investors.
The platform ranks mutual funds using a 3-layer scoring system (Quant + Risk + AI), 
provides Monte Carlo predictions, and delivers human-language explanations via a chatbot.

---

## 🟢 Protocol 0: Initialization
- [x] Create `gemini.md` (Project Constitution)
- [x] Create `task_plan.md`
- [x] Create `findings.md`
- [x] Create `progress.md`
- [ ] Answer 5 Blueprint Discovery Questions
- [ ] Confirm Data Schema in `gemini.md`
- [ ] Get Blueprint approval before coding

---

## 🏗️ Phase 1: B — Blueprint
- [ ] Discovery Questions answered by user
- [ ] Define complete JSON Data Schema (confirmed)
- [ ] Research AMFI & NSE APIs
- [ ] Research LLM API options
- [ ] Create `architecture/01_system_overview.md`
- [ ] Blueprint approved ✅

---

## ⚡ Phase 2: L — Link (Connectivity)
- [ ] Test AMFI India API (NAV data endpoint)
- [ ] Test NSE/BSE API access
- [ ] Verify LLM API key works
- [ ] Verify PostgreSQL connection
- [ ] Create `tools/verify_amfi_connection.py`
- [ ] Create `tools/verify_llm_connection.py`
- [ ] All connections green ✅

---

## ⚙️ Phase 3: A — Architect (3-Layer Build)

### Layer 1: Architecture SOPs
- [ ] `architecture/01_system_overview.md`
- [ ] `architecture/02_data_collection_sop.md`
- [ ] `architecture/03_metrics_engine_sop.md`
- [ ] `architecture/04_prediction_engine_sop.md`
- [ ] `architecture/05_ai_layer_sop.md`
- [ ] `architecture/06_scoring_sop.md`
- [ ] `architecture/07_chatbot_sop.md`
- [ ] `architecture/08_api_endpoints_sop.md`

### Layer 2: Navigation (FastAPI Routes)
- [ ] `/api/funds/list` — list and filter funds
- [ ] `/api/funds/{id}/analyze` — full analysis
- [ ] `/api/recommendations` — personalized list
- [ ] `/api/chat` — chatbot conversation
- [ ] `/api/simulate` — Monte Carlo simulation

### Layer 3: Tools (Python Scripts)
#### Data Collection
- [ ] `tools/fetch_amfi_nav.py`
- [ ] `tools/fetch_nse_data.py`
- [ ] `tools/parse_fund_portfolio.py`

#### Metrics Engine
- [ ] `tools/compute_cagr.py`
- [ ] `tools/compute_risk_metrics.py`
- [ ] `tools/compute_drawdown.py`
- [ ] `tools/compute_consistency.py`

#### Prediction Engine
- [ ] `tools/monte_carlo_simulation.py`
- [ ] `tools/arima_forecast.py`
- [ ] `tools/goal_probability.py`

#### AI Layer
- [ ] `tools/ai_fund_explainer.py`
- [ ] `tools/ai_sector_analyzer.py`
- [ ] `tools/ai_chatbot.py`

#### Scoring
- [ ] `tools/compute_final_score.py`

---

## ✨ Phase 4: S — Stylize (Frontend)

### React.js Frontend
- [ ] Setup Vite + React + Tailwind + Recharts
- [ ] Homepage — Hero + CTA + Risk Calculator
- [ ] Dashboard — Portfolio projection, Risk meter, Fund comparison
- [ ] Fund Detail Page — Score breakdown, Prediction charts, AI explanation
- [ ] AI Chat Section — Conversational UI
- [ ] Disclaimer Footer (SEBI)
- [ ] Mobile responsive design

---

## 🛰️ Phase 5: T — Trigger (Deployment)
- [ ] Dockerize FastAPI backend
- [ ] Containerize PostgreSQL + Redis
- [ ] Build React frontend (static export or Nginx)
- [ ] Create `docker-compose.yml`
- [ ] Deploy to cloud (TBD post-discovery)
- [ ] Set up daily NAV update cron job
- [ ] Finalize `gemini.md` Maintenance Log

---

## 🚧 CURRENT STATUS
> **BLOCKED — Awaiting Discovery Question answers from user**
