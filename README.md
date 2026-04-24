# ⚡ Smart Venue AI v2
## Powered by Antigravity Engine

> **Eliminating friction in physical venues using intelligent systems.**  
> Built for the Google Developers + Hack2Skill Hackathon.

---

## 🎯 What It Does

Smart Venue AI transforms the attendee experience at large sporting events using real-time crowd intelligence:

| Feature | Description |
|---|---|
| 🗺️ **Live Crowd Heatmap** | Radial gradient halos with pulse animations for high-density zones |
| 🛣️ **Smart Routing** | Friction-scored least-resistance paths to food, seats, restrooms, exits |
| ⏱️ **Queue Prediction** | Per-zone wait time estimates updated every 4 seconds |
| 🔔 **Real-Time Alerts** | Auto-generated overcrowding + admin broadcast system |
| ⚡ **Antigravity Engine** | Tracks time saved, congestion avoided, friction scores |
| 🎬 **Demo Mode** | Step-by-step playbook with animated scenario cascade |
| ⚙️ **Admin Dashboard** | Scenario control, alert broadcast, zone monitoring |

---

## 🚀 Quick Start

### Local Dev (Fastest — No Docker)

```bash
# Terminal 1: Backend
cd backend
cp .env.example .env
npm install
npm run dev
# → http://localhost:8080

# Terminal 2: Frontend
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

**Admin token:** `smartvenue-admin-2024`

### Docker Compose

```bash
docker compose -f docker/docker-compose.yml up --build
# Frontend: http://localhost:3000
# Backend:  http://localhost:8080
```

---

## 🏗️ Architecture

```
frontend/                    React 18 + Vite + Tailwind + Leaflet + Zustand
  src/
    store/venueStore.js      Global Zustand state + scenario overrides
    components/
      VenueMap.jsx           Leaflet heatmap with radial halos + route lines
      KPISidebar.jsx         Animated KPI counters + zone density bars
      ContextPanel.jsx       Route finder + alerts + queue tabs
      ScenarioSwitcher.jsx   Normal / Rush / Emergency cascade trigger
      IconNav.jsx            4-icon vertical nav + demo mode toggle
      ToastContainer.jsx     Cinematic toast notifications
    pages/
      AttendeeDashboard.jsx  4-column layout: nav + sidebar + map + context
      AdminDashboard.jsx     Admin controls with auth guard
      DemoPlaybook.jsx       6-step guided demo experience

backend/                     Node.js + Express
  src/
    services/
      antigravityEngine.js   Core intelligence (friction scoring, routing)
      mockDataGenerator.js   Real-time crowd simulation
      firestore.js           Firestore with in-memory fallback
    routes/                  REST API: crowd, routes, alerts, queues, admin
    index.js                 SSE stream + bootstrap

docker/                      Dockerfile.backend + Dockerfile.frontend + compose
docs/                        System design, cost analysis, deployment guide
```

---

## 🌀 Antigravity Engine

The core intelligence. Explainable, fast, zero ML latency:

```
Friction Score  = (zone_density × 0.5) + (queue_wait × 0.3) + (distance × 0.2)
Best Route      = argmin(Friction Score across all valid paths)
Time Saved      = Baseline(crowded_path) − Optimal(recommended_path)
```

---

## 💻 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, Leaflet, Zustand |
| Backend | Node.js 18, Express, node-cache |
| State | Zustand (global, atomic, no flicker) |
| Maps | React-Leaflet + custom SVG overlays |
| Database | Firestore (optional, in-memory fallback) |
| Deployment | Docker, Google Cloud Run |
| Fonts | Space Mono + DM Sans + Space Grotesk |

---

## 🎮 Demo Scenarios

| Scenario | Trigger | Effect |
|---|---|---|
| 🟢 Normal | Default | Moderate density, short queues |
| 🔴 Rush Hour | Halftime | Food 85–95%, Restrooms 90%+ |
| 🚨 Emergency | Critical | Gate 98%, Stands 96%, Auto-alerts fire |

Switch live via the top bar or Admin → Scenario panel.

---

## 🎬 Demo Playbook

Navigate to `/demo` or click 🎬 in the icon nav for a 6-step guided walkthrough:

1. Welcome + overview
2. Normal event baseline
3. Rush hour / halftime surge
4. Antigravity routing in action
5. Emergency protocol
6. Impact KPI results

---

## 💸 Cost (Google Cloud Run)

| Scale | Est. Monthly |
|---|---|
| 100 users (hackathon) | ~$5 |
| 1,000 users (small event) | ~$63 |
| 10,000 users (stadium) | ~$666 |

See [`docs/SYSTEM_DESIGN_AND_COST.md`](docs/SYSTEM_DESIGN_AND_COST.md) for full breakdown.

---

## 📁 Key Files

| File | Purpose |
|---|---|
| `backend/src/services/antigravityEngine.js` | Core friction scoring + routing |
| `backend/src/services/mockDataGenerator.js` | Crowd simulation |
| `frontend/src/store/venueStore.js` | Global Zustand state |
| `frontend/src/components/VenueMap.jsx` | Live heatmap |
| `frontend/src/components/KPISidebar.jsx` | Animated KPIs |
| `frontend/src/pages/DemoPlaybook.jsx` | Guided demo |
| `docs/DEPLOYMENT_GUIDE.md` | Cloud Run steps |

---

*Made with ⚡ for Google Developers + Hack2Skill*  
*Smart Venue AI – Eliminating friction. Powered by Antigravity.*
