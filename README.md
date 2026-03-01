# 🌍 Global Relocation & Travel Decision Intelligence Engine

An AI-powered full-stack web application that helps users make smarter relocation and travel decisions by analyzing multiple destinations in real time — scoring them across safety, healthcare, environmental quality, and cost of living.

---

## ✨ Features

- 🔍 **Multi-destination comparison** — Analyze multiple countries side by side
- 📊 **Intelligent scoring engine** — Weighted scoring across key life-quality metrics
- 🗺️ **Interactive results** — Animated rank cards, radar charts, and bar charts
- 🏆 **Top pick highlight** — Automatically surfaces the best-matched destination
- 🧩 **Country Detail Modal** — Click any result for a full breakdown with strengths/weaknesses
- ⚡ **Server-side caching** — 60-minute in-memory cache to minimize redundant API calls
- 🌐 **Real-time data** — Aggregates live data from multiple public APIs

---

## 🏗️ Project Structure

```
Global allocation/
├── backend/                        # Node.js + Express API server
│   ├── server.js                   # Entry point, middleware setup
│   └── src/
│       ├── cache/index.js          # In-memory caching (node-cache, 60min TTL)
│       ├── controllers/            # HTTP request handlers (validate → delegate → respond)
│       ├── middlewares/            # Global error handler
│       ├── routes/                 # API route definitions
│       ├── engine/
│       │   ├── orchestrator.js     # Coordinates all API calls and the scoring pipeline
│       │   ├── normalizer.js       # Normalizes raw API data to a 0–100 scale
│       │   ├── scorer.js           # Applies weighted scoring logic
│       │   └── explainer.js        # Generates human-readable result summaries
│       └── services/               # External API integrations
│           ├── restCountries.service.js
│           ├── weather.service.js
│           ├── waqi.service.js
│           └── resettle.service.js
│
└── frontend/                       # React + Vite + TailwindCSS
    └── src/
        ├── components/             # Reusable UI components
        │   ├── ui/                 # Base elements (dropdowns, badges, loading states)
        │   └── layout/             # Header, Container, Layout wrappers
        ├── hooks/                  # Custom React hooks (useAnalyze, useCountries)
        ├── pages/                  # Page components (Landing, Analysis, Results)
        └── services/               # Frontend API service layer
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- npm v9+

### 1. Clone the repo

```bash
git clone https://github.com/vanajasudha/Global-relocation-intelligence-system.git
cd Global-relocation-intelligence-system
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside `backend/`:

```env
PORT=5000
NODE_ENV=development
OPENWEATHER_API_KEY=your_key_here
WAQI_API_KEY=your_key_here
```

> Get free API keys from [OpenWeatherMap](https://openweathermap.org/api) and [WAQI](https://aqicn.org/data-platform/token/)

```bash
npm run dev
# Runs at http://localhost:5000
```

### 3. Frontend Setup

```bash
cd ../frontend
npm install
npm run dev
# Runs at http://localhost:5173
```

---

## 🔌 API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Server health check |
| `POST` | `/api/analyze` | Core analysis endpoint |

### `POST /api/analyze`

**Request:**
```json
{
  "locations": ["Germany", "Canada", "Japan"],
  "preferences": {
    "riskTolerance": "low",
    "duration": "long-term"
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": [ ... ],
  "meta": {
    "processedAt": "...",
    "locationCount": 3,
    "diagnosticsSummary": { "engineSuccess": true, "totalMissingMetrics": 0 }
  }
}
```

---

## 🛠️ Tech Stack

### Backend
| | |
|---|---|
| **Node.js + Express** | API server |
| **Helmet + CORS** | Security & cross-origin access |
| **Morgan** | HTTP request logging |
| **node-cache** | In-memory response caching |
| **Axios** | External API requests |
| **dotenv** | Environment variable management |

### Frontend
| | |
|---|---|
| **React 18 + Vite** | UI framework & build tool |
| **TailwindCSS** | Utility-first styling |
| **Framer Motion** | Animations & transitions |
| **Recharts** | Data visualization charts |
| **Lucide React** | Icon library |

---

## ⚠️ Security Note

**Never commit your `.env` file.** Ensure your `.gitignore` includes:

```
.env
backend/.env
node_modules/
```

Share configuration with teammates using a `.env.example` file with empty values.

---

## 📄 License

Built for hackathon purposes. Free to fork and extend.
