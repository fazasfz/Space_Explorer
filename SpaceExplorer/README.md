# SpaceExplorer 2.0 — Technical Documentation

**SpaceExplorer 2.0** is a mobile-first, full-stack astronomy web app built with **React + Vite**, **Node.js + Express**, **MongoDB Atlas**, and **Google Gemini AI**.

---

## Architecture Overview

### Pages & Routes

| Route | Page | Description |
| :--- | :--- | :--- |
| `/` → `/tonight` | **Tonight's Sky** | Interactive local sky hero (GPS/city search, live cloud cover & visibility, Moon phase, Bortle 1–9 slider, Naked Eye vs. Telescope targets), **This Week in Space** news digest, and **Learn** (NASA's Eyes on the Solar System 3D). |
| `/my-sky` | **My Sky** | Full-viewport embedded **Stellarium Web** interactive star map. |
| `/observations` | **Observation Log** | Astronomy observation journal with MongoDB persistence (and `localStorage` fallback), VirtualSky viewport, live stats, 6-month Chart.js bar chart, and slide-in detailed entry form. |
| `/guide` | **Space Guide** | Sky-aware AI astronomy chatbot powered by Google Gemini (`gemini-3.5-flash-lite`) with `localStorage` history persistence and a global floating launcher icon on every page. |
| `/credits` | **Cosmic Credits** | Filterable attribution page documenting every external API, embed, and open-source library used across the app. |

---

## Backend API & Database

### MongoDB Models (`backend/models/`)
- **`Observation.js`** — Stores user observation logs (`objectName`, `objectType`, `constellation`, `observedAt`, `locationName`, `equipment`, `seeing`, `bortleScale`, `photoUrl`, `notes`, `rating`) indexed on `observedAt`.
- **`DailyCache.js`** — Caches external API responses (Spaceflight News feed for 30 minutes) to improve speed and avoid rate limits.

### REST Endpoints (`backend/routes/`)
| Method & Path | Purpose |
| :--- | :--- |
| `GET /api/health` | Service health check for Render / monitoring. |
| `GET /api/tonight/news` | Fetches and caches latest articles from Spaceflight News API v4. |
| `GET /api/observations` | Returns all saved observations sorted newest-first. |
| `POST /api/observations` | Creates a new observation in MongoDB. |
| `DELETE /api/observations/:id` | Deletes an observation by ID. |
| `POST /api/guide/chat` | Sends conversation history + optional tonight sky context to Google Gemini (`gemini-3.5-flash-lite`) and returns `{ reply }`. |

---

## External Data Sources & Credits

| Source | Used On | Purpose |
| :--- | :--- | :--- |
| [Open-Meteo](https://open-meteo.com/) | Tonight | Live cloud cover, visibility, humidity, temperature, sunset/sunrise, and city geocoding (no key required). |
| [Astronomy Engine](https://github.com/cosinekitty/astronomy) | Tonight | Client-side Moon phase, illumination %, and real-time planet/deep-sky altitude & direction math. |
| [BigDataCloud](https://www.bigdatacloud.com/) | Tonight | Reverse geocoding GPS coordinates into city/country names. |
| [Spaceflight News API v4](https://spaceflightnewsapi.net/) | Tonight | Live space news & NASA APOD dispatches (cached via Express + MongoDB). |
| [NASA's Eyes on the Solar System](https://eyes.nasa.gov/apps/solar-system/#/home) | Tonight (Learn) | Real-time 3D interactive solar system & NASA spacecraft explorer. |
| [Stellarium Web](https://stellarium-web.org/) | My Sky | Full-screen interactive planetarium star map. |
| [LCO VirtualSky](https://virtualsky.lco.global/) | Observation Log | Coordinate-centered celestial viewport. |
| [Google Gemini API](https://ai.google.dev/) | Space Guide | Conversational AI astronomy assistant (`@google/genai`). |

---

## Project Structure

```text
SpaceExplorer2.0/
├── backend/
│   ├── .env.example
│   ├── config/db.js
│   ├── models/
│   │   ├── DailyCache.js
│   │   └── Observation.js
│   ├── routes/
│   │   ├── guide.js
│   │   ├── observation.js
│   │   └── tonight.js
│   ├── seed.js
│   ├── server.js
│   └── package.json
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vercel.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── components/
        │   ├── ConfirmModal.jsx
        │   ├── EmptyState.jsx
        │   ├── GuideFab.jsx
        │   ├── Header.jsx
        │   ├── Navigation.jsx
        │   ├── ObservationsChart.jsx
        │   ├── SlidePanel.jsx
        │   └── Starfield.jsx
        ├── context/
        │   └── ToastContext.jsx
        ├── pages/
        │   ├── CreditsPage.jsx
        │   ├── MySkyPage.jsx
        │   ├── ObservationsPage.jsx
        │   ├── SpaceGuidePage.jsx
        │   └── TonightPage.jsx
        ├── services/
        │   ├── api.js
        │   └── skyCalculator.js
        └── styles/
            ├── animations.css
            ├── base.css
            ├── components.css
            ├── layout.css
            └── pages.css
```

---

## Local Setup

### 1. Backend
```bash
cd SpaceExplorer2.0/backend
npm install
cp .env.example .env
```
Edit `backend/.env`:
```env
PORT=5000
MONGO_URI=<your_mongodb_atlas_uri>
GEMINI_API_KEY=<your_gemini_api_key>
FRONTEND_URL=http://localhost:5173
```
*(Optional: run `node seed.js` to populate sample observations.)*
```bash
npm run dev
```

### 2. Frontend
```bash
cd SpaceExplorer2.0/frontend
npm install
npm run dev
```
The Vite dev server runs on `http://localhost:5173` and proxies `/api` requests to `http://localhost:5000`.

---

## Split Deployment (Vercel + Render + MongoDB Atlas)

1. **MongoDB Atlas:** Create an M0 cluster, whitelist `0.0.0.0/0` in Network Access, and copy the connection string.
2. **Render (Backend Web Service):**
   - **Root Directory:** `SpaceExplorer2.0/backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Environment Variables:** `MONGO_URI`, `GEMINI_API_KEY`, `FRONTEND_URL`
   - Confirm live status at `https://<your-render-url>/api/health`.
3. **Vercel (Frontend):**
   - **Root Directory:** `SpaceExplorer2.0/frontend`
   - **Framework Preset:** Vite (`vercel.json` is preconfigured for SPA route rewrites)
   - **Environment Variable:** `VITE_API_URL=https://<your-render-url>/api`
4. Copy your deployed Vercel URL into `FRONTEND_URL` on Render and redeploy so CORS permits your production domain.
