# 🔍 findings.md — Research & Discoveries
> B.L.A.S.T. System | Last updated: 2026-02-21

---

## 📡 Data Source Research

### AMFI India (Association of Mutual Funds in India)
- **NAV Data URL:** `https://www.amfiindia.com/spages/NAVAll.txt`
  - Free, public, no auth required
  - Returns all fund NAVs daily in pipe-delimited format
  - Fields: Scheme Code | ISIN Div Payout | ISIN Div Reinvest | Scheme Name | Net Asset Value | Date
- **Historical NAV API (mfapi.in):** `https://api.mfapi.in/mf/{scheme_code}`
  - Free, unofficial but widely used in India fintech
  - Returns full NAV history as JSON
  - No authentication needed
  - Rate limits: Unknown, use delay between requests

### NSE India
- **NSE Data:** Requires session-based access (browser-like headers needed)
- **Alternative:** Use `yfinance` for NSE-listed index data (Nifty 50, etc.)
- **BSE:** Similar session requirement; consider `jugaad-trader` library

### Benchmark Data (for Beta/Alpha calculations)
- **Nifty 50 historical:** Available via `yfinance` ticker `^NSEI`
- **Nifty 500:** `^NSEI` proxies; sector indices available
- **Risk-free rate:** RBI 10-year G-Sec yield (~7.1% as of 2025-26)

---

## 🐍 Python Libraries

| Library | Purpose |
|---------|---------|
| `pandas` | Data manipulation, rolling computations |
| `numpy` | Numerical computations |
| `scipy` | Statistical distributions (Monte Carlo) |
| `scikit-learn` | Regression, normalization |
| `statsmodels` | ARIMA forecasting |
| `prophet` (Facebook) | Time series forecasting |
| `requests` | API calls |
| `fastapi` | REST API backend |
| `sqlalchemy` | ORM for PostgreSQL |
| `redis-py` | Redis caching client |
| `yfinance` | Market/benchmark data |

---

## 🤖 LLM API Options

| Provider | Model | Cost | Notes |
|----------|-------|------|-------|
| Google Gemini | gemini-1.5-flash | Free tier available | Recommended for India |
| OpenAI | GPT-4o-mini | ~$0.15/1M tokens | Reliable |
| Anthropic | Claude Haiku | ~$0.25/1M tokens | Good reasoning |
| Groq | Llama 3.1 | Free tier | Very fast |

---

## 📊 Metrics Computation Notes

### CAGR Formula
```
CAGR = (End NAV / Start NAV)^(1/years) - 1
```

### Sharpe Ratio
```
Sharpe = (Portfolio Return - Risk Free Rate) / Std Dev of Returns
```
- Annualize daily std dev: `daily_std * sqrt(252)`

### Sortino Ratio
```
Sortino = (Portfolio Return - Risk Free Rate) / Downside Deviation
```
- Downside deviation uses only negative return days

### Beta
```
Beta = Cov(Fund Returns, Benchmark Returns) / Var(Benchmark Returns)
```
- Uses Nifty 50 as benchmark for equity funds

### Max Drawdown
```
Max Drawdown = (Peak NAV - Trough NAV) / Peak NAV
```

### Monte Carlo Simulation
- Run 10,000 simulations over investment horizon
- Assume log-normal return distribution
- Parameters: historical mean daily return, historical daily std dev
- Output: percentile distribution (5th, 50th, 95th)
- Goal achievement prob = % of simulations that reach target corpus

---

## ⚠️ Constraints & Gotchas

1. **AMFI NAV text file is updated daily at ~6 PM IST** — schedule cron accordingly
2. **mfapi.in historical data** — may have gaps for older funds; handle gracefully
3. **NSE API** requires special headers (User-Agent, Referer) to avoid 403
4. **Direct Funds vs Regular** — expense ratios differ; always prefer Direct
5. **Category classification** — SEBI mandates strict category names; use these
6. **Legal Disclaimer** — mandatory; platform is NOT SEBI registered RIA

---

## 🔗 Useful GitHub Resources (Pending Phase 1 Research)
- [ ] Search: "mutual fund analysis python AMFI"
- [ ] Search: "monte carlo SIP simulation python"
- [ ] Search: "mfapi python wrapper"
- [ ] Search: "fastapi react financial dashboard"

---

## 🚀 V1.1 Feature Backlog (User Approved — Add Later)

| # | Feature | Why It Matters |
|---|---------|---------------|
| 1 | **SIP Calculator** — slider for ₹X + years → live corpus graph | Most viral personal finance feature |
| 2 | **Fund vs Fund Comparison** — side-by-side 2–3 fund comparison | Drives engagement, rivals Groww/ET Money |
| 3 | **Crash Test Section** — how fund performed in COVID 2020, 2022, 2008 | Unique differentiator — no major Indian platform does this well |
| 4 | **Risk Profile Quiz** — 5 fun questions with animated "risk speedometer" | More engaging than dropdowns |
| 5 | **SIP Health Score** — user enters existing fund → we score + suggest | Huge for experienced investors |
| 6 | **Goal Tracker** — set ₹target + years → shows required SIP + best funds | Prediction engine already supports this |
| 7 | **Category Browser** — browse by Large Cap / ELSS / Hybrid etc. | Like Amazon for mutual funds |
| 8 | **PDF Report** — downloadable top-10 recommendation report | ₹199 premium upsell feature |
| 9 | **Live NAV badge** — "Last updated: Today 6:15 PM" | Trust signal for users |
| 10 | **Learn Section** — explainers on CAGR, SIP, SIP vs lump sum | Keeps beginners engaged |
