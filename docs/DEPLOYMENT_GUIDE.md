# 🚀 Smart Venue AI v2 – Deployment Guide
## Google Cloud Run (Step-by-Step)

---

## Option A: Local Dev Without Docker (Fastest)

```bash
# 1. Backend
cd backend
cp .env.example .env
npm install
npm run dev
# Runs on http://localhost:8080

# 2. Frontend (new terminal)
cd frontend
npm install
npm run dev
# Runs on http://localhost:5173 (proxies /api → :8080)
```

**Admin token:** `smartvenue-admin-2024`

---

## Option B: Docker Compose

```bash
# From project root:
docker compose -f docker/docker-compose.yml up --build

# Frontend: http://localhost:3000
# Backend:  http://localhost:8080
# Health:   http://localhost:8080/health
```

---

## Option C: Google Cloud Run (Production)

### Prerequisites

```bash
# Install Google Cloud SDK
# https://cloud.google.com/sdk/docs/install

gcloud auth login
gcloud auth configure-docker

export PROJECT_ID=your-gcp-project-id
gcloud config set project $PROJECT_ID

gcloud services enable \
  run.googleapis.com \
  cloudbuild.googleapis.com \
  firestore.googleapis.com \
  artifactregistry.googleapis.com
```

### 1. Create Artifact Registry

```bash
gcloud artifacts repositories create smart-venue \
  --repository-format=docker \
  --location=asia-south1 \
  --description="Smart Venue AI v2 containers"
```

### 2. Build & Push Backend

```bash
cd backend/

docker build -f ../docker/Dockerfile.backend \
  -t asia-south1-docker.pkg.dev/$PROJECT_ID/smart-venue/backend:v2 .

docker push asia-south1-docker.pkg.dev/$PROJECT_ID/smart-venue/backend:v2
```

### 3. Deploy Backend

```bash
gcloud run deploy smart-venue-backend \
  --image=asia-south1-docker.pkg.dev/$PROJECT_ID/smart-venue/backend:v2 \
  --platform=managed \
  --region=asia-south1 \
  --allow-unauthenticated \
  --port=8080 \
  --memory=512Mi \
  --cpu=1 \
  --min-instances=0 \
  --max-instances=10 \
  --concurrency=80 \
  --set-env-vars="ADMIN_TOKEN=smartvenue-admin-2024,GOOGLE_CLOUD_PROJECT=$PROJECT_ID,NODE_ENV=production"

export BACKEND_URL=$(gcloud run services describe smart-venue-backend \
  --region=asia-south1 --format='value(status.url)')
echo "Backend: $BACKEND_URL"
```

### 4. Build & Push Frontend

```bash
cd frontend/

docker build -f ../docker/Dockerfile.frontend \
  --build-arg VITE_API_URL=$BACKEND_URL/api \
  -t asia-south1-docker.pkg.dev/$PROJECT_ID/smart-venue/frontend:v2 .

docker push asia-south1-docker.pkg.dev/$PROJECT_ID/smart-venue/frontend:v2
```

### 5. Deploy Frontend

```bash
gcloud run deploy smart-venue-frontend \
  --image=asia-south1-docker.pkg.dev/$PROJECT_ID/smart-venue/frontend:v2 \
  --platform=managed \
  --region=asia-south1 \
  --allow-unauthenticated \
  --port=8080 \
  --memory=256Mi \
  --cpu=1 \
  --min-instances=0 \
  --max-instances=5

export FRONTEND_URL=$(gcloud run services describe smart-venue-frontend \
  --region=asia-south1 --format='value(status.url)')
echo "Frontend: $FRONTEND_URL"
```

### 6. Update CORS

```bash
gcloud run services update smart-venue-backend \
  --region=asia-south1 \
  --update-env-vars="FRONTEND_URL=$FRONTEND_URL"
```

---

## Environment Variables

### Backend
| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | No | `8080` | Server port |
| `FRONTEND_URL` | Yes (prod) | `*` | CORS origin |
| `ADMIN_TOKEN` | Yes | `smartvenue-admin-2024` | Admin panel token |
| `GOOGLE_CLOUD_PROJECT` | No | `smart-venue-ai` | GCP project |
| `NODE_ENV` | No | `development` | Environment |

### Frontend
| Variable | Required | Default | Description |
|---|---|---|---|
| `VITE_API_URL` | No | `/api` | Backend base URL |

---

## Firestore Setup (Optional)

```bash
gcloud firestore databases create --region=asia-south1

gcloud iam service-accounts create smart-venue-sa \
  --display-name="Smart Venue AI Service Account"

gcloud projects add-iam-policy-binding $PROJECT_ID \
  --member="serviceAccount:smart-venue-sa@$PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/datastore.user"

gcloud run services update smart-venue-backend \
  --region=asia-south1 \
  --service-account=smart-venue-sa@$PROJECT_ID.iam.gserviceaccount.com
```

> Without Firestore, the app runs entirely in-memory — perfectly fine for demos.

---

## Verify Deployment

```bash
# Health check
curl $BACKEND_URL/health

# Crowd data
curl $BACKEND_URL/api/crowd/zones

# Active alerts
curl $BACKEND_URL/api/alerts/active

# Antigravity insights
curl $BACKEND_URL/api/antigravity/insights

# Admin dashboard
curl -H "X-Admin-Token: smartvenue-admin-2024" \
  $BACKEND_URL/api/admin/dashboard
```

---

## Demo Quick-Start (Hackathon)

```bash
# Trigger rush hour for demo
curl -X POST $BACKEND_URL/api/admin/scenario \
  -H "Content-Type: application/json" \
  -H "X-Admin-Token: smartvenue-admin-2024" \
  -d '{"scenario": "overcrowding"}'

# Find best food route
curl -X POST $BACKEND_URL/api/routes/find \
  -H "Content-Type: application/json" \
  -d '{"destinationType": "food", "lat": 17.4396, "lng": 78.3849}'

# Get Antigravity insights
curl $BACKEND_URL/api/antigravity/insights
```

---

*Smart Venue AI v2 – Powered by Antigravity Engine*  
*Google Developers + Hack2Skill Hackathon*
