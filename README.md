# SpaceExplorer 2.0

**SpaceExplorer 2.0** is a mobile-first, full-stack astronomy and stargazing web application built with **React**, **Express**, **MongoDB Atlas**, and **Google Gemini AI**. It brings together real-time local sky visibility, an interactive Stellarium planetarium, a personal observation log, an AI astronomy guide, and open-science data credits inside a dark-glass mission-control interface.

---

## Features & Pages

1. **Tonight's Sky (`/tonight`)**
   - **Interactive Sky Hero:** Detects your GPS location (with manual city search fallback), fetches live cloud cover, visibility, temperature, and sunset via Open-Meteo, calculates exact Moon phase & illumination with `astronomy-engine`, lets you adjust local light pollution (Bortle 1–9), and splits tonight's visible planets, stars, and deep-sky targets into **Naked Eye** vs. **Needs Telescope**.
   - **This Week in Space:** Live spaceflight news & NASA APOD dispatches from Spaceflight News API v4 (cached via Express + MongoDB).
   - **Learn:** Direct access and optional inline 3D preview of **NASA's Eyes on the Solar System**.
2. **My Sky (`/my-sky`)**
   - Full-viewport embedded **Stellarium Web** interactive planetarium.
3. **Observation Log (`/observations`)**
   - Personal astronomy journal backed by MongoDB Atlas (with offline `localStorage` fallback), live VirtualSky viewport, seeing/Bortle/star-rating logging, and a 6-month Chart.js activity bar chart.
4. **Space Guide (`/guide`) + Persistent Floating Icon**
   - Mobile-first AI astronomy chatbot powered by **Google Gemini (`gemini-3.5-flash-lite`)**, aware of your current sky conditions, with `localStorage` chat history and an always-available floating button across all pages.
5. **Cosmic Credits (`/credits`)**
   - Filterable directory crediting every external API, ephemeris engine, planetarium embed, and open-source library powering the app.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 19, Vite, React Router, `astronomy-engine`, Chart.js, tsParticles |
| **Backend** | Node.js, Express 5, `@google/genai` (Gemini API) |
| **Database** | MongoDB Atlas (via Mongoose) |
| **Deployment** | Split — **Vercel** (Frontend) + **Render** (Backend) + **MongoDB Atlas** |

---

## Quick Start (Local Development)

### 1. Backend
```bash
cd SpaceExplorer2.0/backend
npm install
cp .env.example .env
# Fill in MONGO_URI and GEMINI_API_KEY inside .env
npm run dev
```

### 2. Frontend
```bash
cd SpaceExplorer2.0/frontend
npm install
npm run dev
```
Open `http://localhost:5173` (API runs on `http://localhost:5000`).

---

## Deployment (Vercel + Render + MongoDB Atlas)

- **Backend (Render):** Root directory `SpaceExplorer2.0/backend`, Build `npm install`, Start `npm start`. Set env vars `MONGO_URI`, `GEMINI_API_KEY`, and `FRONTEND_URL`. Verify at `/api/health`.
- **Frontend (Vercel):** Root directory `SpaceExplorer2.0/frontend` (`vercel.json` handles SPA routing). Set env var `VITE_API_URL=https://<your-render-service>.onrender.com/api`.

For full architecture details, API endpoints, and file structure, see [SpaceExplorer2.0/README.md](./SpaceExplorer2.0/README.md).
