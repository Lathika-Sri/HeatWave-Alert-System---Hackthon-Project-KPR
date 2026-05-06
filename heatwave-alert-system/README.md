# 🌡 HeatGuard — Smart Heatwave Health Risk Alert System v2.0

A full-stack AI-powered web application for real-time heatwave risk assessment with GPS detection, live weather, SMS alerts, and an ensemble AI model.

---

## 🚀 Quick Start

```bash
git clone https://github.com/your-username/heatwave-alert-system.git
cd heatwave-alert-system
npm run install-all       # installs root + client + server deps
cd server && cp .env.example .env   # configure your API keys
npm run dev               # starts both servers
```

- **Frontend**: http://localhost:3000  
- **Backend API**: http://localhost:5000

---

## 🔑 API Keys Setup (all optional — app works without them)

| Service | Key in `.env` | Get it free at |
|---------|---------------|----------------|
| Weather | `OPENWEATHER_API_KEY` | [openweathermap.org/api](https://openweathermap.org/api) |
| SMS | `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER` | [twilio.com](https://twilio.com) |
| Database | `MONGO_URI` | [mongodb.com/atlas](https://mongodb.com/atlas) (free) |

> Without API keys, the app uses **mock data** — perfect for demo and development.

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🔍 **Risk Engine** | Rule-based weighted formula with Heat Index, UV index, wind adjustment |
| 🌤 **Live Weather API** | OpenWeatherMap — real-time weather + 5-day forecast by city or GPS |
| 📍 **GPS Auto-Detect** | Browser geolocation → live weather → automatic risk calculation |
| 🧠 **AI Prediction** | 3-tree gradient-boosted ensemble + WBGT physiological model |
| 📱 **SMS Alerts** | Twilio SMS + CRON job every 30 min + subscription management |
| 🗄 **MongoDB** | Full persistence — risk history, AI training data, SMS subscriptions |

---

## 📁 Project Structure

```
heatwave-alert-system/
├── client/                          # React Frontend
│   └── src/
│       ├── utils/api.js             # Axios API helpers
│       ├── hooks/useGPS.js          # GPS geolocation hook
│       ├── components/
│       │   ├── Navbar.js            # 6-tab navigation
│       │   ├── RiskForm.js          # Manual input form
│       │   ├── RiskResult.js        # Results + AI cross-check
│       │   ├── WeatherPanel.js      # City search + GPS + forecast
│       │   ├── AIPanel.js           # AI model + WBGT + stats
│       │   ├── SMSPanel.js          # Subscribe / Test / List tabs
│       │   ├── History.js           # MongoDB history table
│       │   └── About.js             # Docs + API reference
│       ├── App.js
│       └── index.css                # Full design system
│
└── server/                          # Node.js + Express Backend
    ├── models/
    │   ├── RiskRecord.js            # Risk assessment records
    │   ├── AlertSubscription.js     # SMS subscribers
    │   └── AITrainingData.js        # AI training records
    ├── services/
    │   ├── riskCalculator.js        # Core formula + Heat Index
    │   ├── weatherService.js        # OpenWeatherMap + mock
    │   ├── smsService.js            # Twilio + mock fallback
    │   ├── aiService.js             # Ensemble AI + WBGT
    │   └── cronService.js           # Auto-alert every 30 min
    ├── controllers/
    │   ├── riskController.js
    │   ├── weatherController.js
    │   ├── smsController.js
    │   └── aiController.js
    ├── routes/
    │   ├── riskRoutes.js
    │   ├── weatherRoutes.js
    │   ├── smsRoutes.js
    │   └── aiRoutes.js
    └── server.js
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/calculate-risk` | Risk score + AI prediction |
| GET  | `/api/weather?city=X` | Live weather by city |
| POST | `/api/weather/coords` | Weather by GPS lat/lon |
| POST | `/api/weather/auto-risk` | GPS → weather → risk (one call) |
| POST | `/api/ai/predict` | AI-only prediction with WBGT |
| GET  | `/api/ai/stats` | AI training data statistics |
| POST | `/api/sms/subscribe` | Subscribe to SMS alerts |
| POST | `/api/sms/send` | Send one-time SMS alert |
| POST | `/api/sms/unsubscribe` | Unsubscribe |
| GET  | `/api/sms/subscriptions` | List active subscribers |
| GET  | `/api/history` | Last 50 risk records |

---

## 🧠 AI Model Architecture

```
Input Features → Feature Engineering → 3-Tree Ensemble → Probability → Risk Level
                     ↓
         - WBGT (Wet Bulb Globe Temperature)
         - Heat × Humidity Interaction
         - Wind Chill Factor
         - UV-Heat Combination Score
                     ↓
    Tree 1: Temperature + Humidity (weight: 0.40)
    Tree 2: WBGT + Age Risk       (weight: 0.35)
    Tree 3: Activity + UV + Combo (weight: 0.25)
                     ↓
         Ensemble Probability → 60–95% Confidence
```

---

## 👥 Team Work Division

| Member | Role | Modules |
|--------|------|---------|
| Member 1 | Frontend | React components, GPS hook, Weather UI, AI Panel, SMS UI |
| Member 2 | Backend | Risk engine, Weather API, SMS/Twilio, AI service, CRON jobs |

---

## 🏆 Category

**HealthTech + ClimateTech + AI**
