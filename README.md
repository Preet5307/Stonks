# SIP Analyzer — B.L.A.S.T.

> **AI-Powered Mutual Fund Intelligence Platform**  
> Answer 5 questions → get your personalised top-10 SIP funds with crash data, corpus predictions, and AI analysis. No sign-up. No sponsored placements. Fully transparent.

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🏆 **BLAST Score** | 40/30/20/10 weighted formula — Quant Performance, Risk Stability, AI Quality, Cost Efficiency |
| 💥 **Crash Test** | Max drawdown + recovery for COVID-19, GFC 2008, Rate Hike 2022, Demonetisation 2016 |
| ⚖️ **Fund vs Fund Radar** | Compare up to 3 funds on 8 dimensions via RadarChart |
| 🧮 **SIP Calculator** | Live sliders → instant best / expected / worst corpus |
| 📈 **20-Year Projection** | Year-by-year Recharts area chart |
| 🤖 **AI Explainer** | Groq Llama 3.3 70B — plain-language strengths, weaknesses, realistic expectations |
| 🌌 **Particle Background** | Canvas-based constellation animation with mouse parallax |

---

## 🏗️ Architecture (B.L.A.S.T.)

```
Blueprint  → architecture/*.md          (SOPs & design docs)
Link       → tools/verify_*.py          (connectivity tests)
Architect  → tools/ + backend/          (data pipeline + FastAPI)
Stylize    → frontend/                  (React + Vite + canvas)
Trigger    → docker-compose.yml         (one-command deployment)
```

### Stack

| Layer | Tech |
|-------|------|
| Backend | FastAPI 0.111, Python 3.11, Pydantic v2 |
| AI | Groq SDK → `llama-3.3-70b-versatile` |
| Fund Data | AMFI NAV feed + mfapi.in NAV history |
| Frontend | React 18, Vite 5, Tailwind CSS v4, Recharts |
| Design | "Deep Space" theme — Instrument Serif + JetBrains Mono |

---

## 🚀 Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- A free [Groq API key](https://console.groq.com)

### 1 — Clone & configure

```bash
git clone <your-repo>
cd Stonks
cp .env.example .env      # add your GROQ_API_KEY
```

`.env` format:
```env
GROQ_API_KEY=gsk_...
```

### 2 — Start the backend

```bash
pip install -r requirements.txt
uvicorn backend.main:app --reload --port 8000
```

API docs: http://localhost:8000/docs

### 3 — Start the frontend

```bash
cd frontend
npm install
npm run dev
```

App: http://localhost:5173

---

## 🐳 Docker (one command)

```bash
docker-compose up --build
```

- Frontend → http://localhost:80
- Backend  → http://localhost:8000/docs

---

## 📡 API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/` | Health check |
| `POST` | `/api/funds/top10` | Ranked top-10 funds for a user profile |
| `POST` | `/api/chat` | AI chatbot (Groq Llama) |
| `POST` | `/api/crash_test` | Crash survivability for a fund |
| `POST` | `/api/simulate` | SIP corpus projection (best/expected/worst) |

### Example — `/api/simulate`

```bash
curl -X POST http://localhost:8000/api/simulate \
  -H "Content-Type: application/json" \
  -d '{"sip_amount": 10000, "years": 15, "rate": 12}'
```

---

## 📁 Project Structure

```
Stonks/
├── architecture/          # SOPs & design docs
├── backend/
│   ├── main.py
│   ├── schemas.py
│   ├── Dockerfile
│   └── routes/
│       ├── funds.py
│       ├── chat.py
│       ├── crash_test.py
│       └── simulate.py
├── frontend/
│   ├── Dockerfile
│   └── src/
│       ├── components/    # 11 components incl. ParticleBackground
│       └── pages/         # HomePage, Onboarding, Dashboard, ToolsPage
├── tools/                 # Data pipeline scripts
├── docker-compose.yml
├── requirements.txt
└── .env
```

---

## ⚠️ Disclaimer

Not SEBI registered. For informational use only. Not financial advice.  
Consult a SEBI-registered investment advisor before investing.
