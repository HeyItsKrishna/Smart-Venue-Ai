# Smart Venue AI v2 – System Design & Cost Analysis
## Powered by Antigravity Engine

---

## 1. Architecture Overview

```
┌──────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER (React)                      │
│                                                                  │
│  ┌──────────┐  ┌─────────────┐  ┌────────────┐  ┌───────────┐  │
│  │ Icon Nav │  │ KPI Sidebar │  │ Venue Map  │  │ Context   │  │
│  │ (4 icons)│  │ (Zustand)   │  │ (Leaflet)  │  │ Panel     │  │
│  └──────────┘  └─────────────┘  └────────────┘  └───────────┘  │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │              ZUSTAND GLOBAL STORE                        │   │
│  │  zones · alerts · sessionStats · scenario · activeRoute  │   │
│  │  demoMode · toasts · apiOnline · lastUpdated             │   │
│  └──────────────────────────────────────────────────────────┘   │
└──────────────────────────────┬───────────────────────────────────┘
                               │ SSE stream + REST
                               ▼
┌──────────────────────────────────────────────────────────────────┐
│              CLOUD RUN – BACKEND API (Node.js/Express)           │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │                   ANTIGRAVITY ENGINE                       │  │
│  │  ┌──────────────┐ ┌──────────────┐ ┌──────────────────┐   │  │
│  │  │  Friction    │ │  Route       │ │  Queue           │   │  │
│  │  │  Scorer      │ │  Calculator  │ │  Estimator       │   │  │
│  │  └──────────────┘ └──────────────┘ └──────────────────┘   │  │
│  │  ┌──────────────┐ ┌──────────────┐ ┌──────────────────┐   │  │
│  │  │  Alert       │ │  Congestion  │ │  Time Saved      │   │  │
│  │  │  Manager     │ │  Predictor   │ │  Calculator      │   │  │
│  │  └──────────────┘ └──────────────┘ └──────────────────┘   │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                  │
│  REST: /api/crowd  /api/routes  /api/alerts  /api/queues         │
│        /api/admin  /api/antigravity  /api/venue                  │
│  SSE:  /api/stream  (4s interval, auto-reconnect)                │
└───────────────────────────┬──────────────────────────────────────┘
                            │
              ┌─────────────┴──────────────┐
              ▼                            ▼
   ┌──────────────────┐        ┌─────────────────────┐
   │    FIRESTORE     │        │   MOCK DATA ENGINE  │
   │  (optional)      │        │                     │
   │  /venues /zones  │        │  Crowd simulation   │
   │  /alerts         │        │  3 profiles:        │
   │  /queue_stats    │        │  arrival / halftime │
   │  /sessions       │        │  / emergency        │
   └──────────────────┘        └─────────────────────┘
```

---

## 2. UI System – Obsidian Final

### Color Palette
```
Background:   #070b12 (obsidian-950)  ← Base canvas
Surface:      #0d1117 (obsidian-900)  ← Cards, sidebars
Elevated:     #111827 (obsidian-800)  ← Inputs, sub-cards
Borders:      rgba(45,212,191,0.12)   ← Teal border at 12%
Accent:       #2dd4bf                 ← Primary teal
Accent glow:  rgba(45,212,191,0.4)    ← Glow shadows
Danger:       #f43f5e
Warning:      #fbbf24
Success:      #22c55e
```

### Typography
```
Display / Labels:  Space Grotesk (600–700)
Body / UI:         DM Sans (300–600)
Monospace / KPIs:  Space Mono (400–700)
```

### 4-Column Layout
```
[56px]  [220px]   [flex-1]    [280px]
IconNav KPISidebar VenueMap   ContextPanel
```

### Zone Visualization
- Radial gradient halos (not flat circles)
- `zone-pulse` CSS animation for density > 80%
- Color: green → amber → orange → red (30/55/75 thresholds)
- Radius scales: 25px + density × 0.5 (25–75px base)

### Route Visualization
- Animated dashed polyline (`stroke-dasharray: 8 6`)
- CSS `dashMove` keyframe — infinite scroll animation
- Destination marker: teal halo + glow ring

---

## 3. State Architecture (Zustand)

```
useVenueStore
├── zones[]              ← Live zone data with density, trend, type
├── alerts[]             ← Active alerts (auto + manual)
├── sessionStats         ← totalTimeSaved, routesOptimized, etc.
├── scenario             ← 'normal' | 'rush' | 'emergency'
├── activeRoute          ← Current route result (from API or local)
├── selectedZone         ← Clicked zone (for detail panel)
├── demoMode             ← Boolean, affects animation speed + UI
├── toasts[]             ← Notification queue (auto-expire 4s)
├── apiOnline            ← SSE connection health indicator
└── lastUpdated          ← Timestamp of last data refresh
```

**Scenario Override Logic:**
When scenario changes, `applyScenarioToZones()` replaces density values
with preset overrides before updating the store — guaranteeing instant
visual cascade without waiting for SSE.

---

## 4. Antigravity Engine – Deep Dive

### What is Antigravity?

> "In physics, gravity pulls mass together and creates resistance.
> In a crowded venue, crowd gravity creates bottlenecks, queues, and chaos.
> Antigravity is the intelligent force that dissolves these frictions."

### Friction Formula (Heuristic, Explainable, Zero-Latency)

```
Friction Score = (zone_density × 0.5)
               + (queue_wait_normalized × 0.3)
               + (distance_normalized × 0.2)

Best Route     = argmin(Friction Score across all destination zones)

Time Saved     = TravelTime(worst_path) − TravelTime(recommended_path)
```

### Why Heuristic over ML?

| Factor | Heuristic | ML |
|---|---|---|
| Latency | <1ms | 50–500ms |
| Explainability | ✅ Full | ❌ Black box |
| Demo reliability | ✅ Deterministic | ❌ Non-deterministic |
| Infrastructure cost | $0 extra | GPU / serving cost |
| Accuracy | Good enough for routing | Marginally better |

### Antigravity Impact Table

| Friction Point | Engine Solution |
|---|---|
| Crowded entry gates | Routes to least-congested gate, shows wait delta |
| Long food queue | Recommends nearest stall with shortest wait |
| Seat navigation | Scores all paths by congestion, picks best segment |
| Emergency response | Fires instant alert broadcast to all active users |
| Post-match chaos | Staggered exit recommendations by zone density |

---

## 5. Data Flow

```
[Mock Generator] ──5s──► [Antigravity Engine] ──► [In-memory State]
                                                         │
                          [Firestore optional] ◄──────── │
                                                         │
[Frontend SSE] ◄──4s poll──────────────────────────────── │
     │
     ▼
[Zustand Store] ──► [React Components re-render atomically]
     │
     ├──► [VenueMap]      zone circles update smoothly
     ├──► [KPISidebar]    animated number counters
     ├──► [ContextPanel]  queue list + alerts refresh
     └──► [ToastContainer] scenario-change notifications
```

---

## 6. Services & Cost

### Google Cloud Run (Backend)
- Serverless, scales to zero, pay-per-request
- 256MB RAM, 0.5 vCPU per instance
- Free tier: 2M requests/month

### Firestore
- Optional — app runs fully in-memory without it
- $0.06/100K reads, $0.18/100K writes
- In-memory cache reduces reads by ~90%

### Cost Estimates

#### 100 Users — Hackathon / Demo
| Service | Usage | Cost/Month |
|---|---|---|
| Cloud Run Backend | ~5K req/day | **FREE** |
| Cloud Run Frontend | Static serving | **FREE** |
| Firestore writes | ~2.8M/month | **~$5** |
| Networking | <1GB | **FREE** |
| **TOTAL** | | **~$5/month** |

#### 1,000 Users — Small Event
| Service | Usage | Cost/Month |
|---|---|---|
| Cloud Run CPU | 100ms × 50K req/day | **~$3.60** |
| Firestore reads | ~140M/month | **~$8.40** |
| Firestore writes | ~28M/month | **~$50.40** |
| Networking | ~5GB | **~$0.60** |
| **TOTAL** | | **~$63/month** |

#### 10,000 Users — Stadium Scale
| Service | Usage | Cost/Month |
|---|---|---|
| Cloud Run CPU | 500K req/day | **~$72** |
| Firestore reads | ~1.4B/month | **~$84** |
| Firestore writes | ~280M/month | **~$504** |
| Networking | ~50GB | **~$6** |
| **TOTAL** | | **~$666/month** |

> ⚠️ At 10K+ users: add Cloud Memorystore (Redis) to cut Firestore reads by 80%.

### Cost Optimization Strategies

1. **In-memory caching** — node-cache already reduces Firestore reads by ~90%
2. **Batch writes** — aggregate zone updates, write once per minute per zone
3. **SSE over WebSockets** — simpler infrastructure, Cloud Run compatible
4. **Firebase Hosting for frontend** — free CDN, no Cloud Run cost
5. **Write frequency tuning** — queue stats at 30s instead of 5s intervals

---

## 7. Scaling Roadmap

```
Phase 1: 0–1K users
  → Single Cloud Run instance
  → node-cache in-memory
  → Firestore optional

Phase 2: 1K–10K users
  → Cloud Run min-instances: 2 (warm)
  → Firestore write batching
  → SSE multiplexing

Phase 3: 10K+ users
  → Cloud Memorystore (Redis)
  → Cloud Run concurrency: 80
  → Pub/Sub for crowd event streaming
  → Cloud CDN for static assets
```

---

## 8. Security

- Admin routes protected by `X-Admin-Token` middleware
- Firestore rules restrict writes to service account only
- CORS restricted to frontend origin
- No PII stored — users are anonymous session IDs
- Rate limiting: 300 req/min per IP on all public endpoints
- Helmet.js for HTTP security headers

---

*Smart Venue AI v2 – Eliminating friction. Powered by Antigravity.*  
*Google Developers + Hack2Skill Hackathon*
