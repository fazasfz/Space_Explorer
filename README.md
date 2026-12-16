# 🌌 SpaceExplorer 2.0

**SpaceExplorer 2.0** is a mobile-first, full-stack astronomy and stargazing web application built with **React**, **Express**, **MongoDB Atlas**, and **Google Gemini AI**. It brings together real-time local sky visibility, an interactive Stellarium planetarium, a personal observation journal, an AI astronomy companion, and open-science data credits inside a dark-glass mission-control interface.

> 🚀 **Live App:** [Open SpaceExplorer 2.0](https://your-live-app-link.vercel.app) *(replace with your live Vercel URL once deployed)*  
> 📂 **Open Source:** This codebase is publicly open to browse, learn from, fork, and build upon.

---

## ✨ Pages & Features

| Route | Page | Highlights |
| :--- | :--- | :--- |
| `/tonight` | **Tonight's Sky** | **Interactive Sky Hero:** GPS auto-location + worldwide city search, live cloud cover & visibility, exact Moon phase & illumination, interactive Bortle 1–9 light-pollution slider, and live **Naked Eye** vs. **Needs Telescope** target lists.<br>**This Week in Space:** Real-time space news & NASA APOD dispatches.<br>**Learn:** Direct link and optional inline 3D preview of **NASA's Eyes on the Solar System**. |
| `/my-sky` | **My Sky** | Full-viewport embedded **Stellarium Web** interactive star map. |
| `/observations` | **Observation Log** | Personal stargazing journal backed by MongoDB Atlas (with offline `localStorage` fallback), live VirtualSky viewport, seeing/Bortle/star-rating logging, and a 6-month Chart.js activity bar chart. |
| `/guide` | **Space Guide** | Sky-aware AI astronomy chatbot powered by **Google Gemini (`gemini-3.5-flash-lite`)**, storing chat history in `localStorage`, paired with a persistent floating Space Guide icon on every page. |
| `/credits` | **Cosmic Credits** | Interactive, filterable credits page documenting every external API, planetarium engine, and open-source tool powering the app. |

---

## 🛠️ Architecture & Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 19, Vite, React Router, `astronomy-engine`, Chart.js, tsParticles |
| **Backend** | Node.js, Express 5, `@google/genai` (Gemini API) |
| **Database** | MongoDB Atlas (Mongoose) |
| **Hosting** | **Vercel** (Frontend) · **Render** (Backend API) · **MongoDB Atlas** (Database) |

### Backend API & Database
- **MongoDB Models:**
  - `Observation` — Persists sky observation logs (`objectName`, `objectType`, `constellation`, `observedAt`, `locationName`, `equipment`, `seeing`, `bortleScale`, `photoUrl`, `notes`, `rating`).
  - `DailyCache` — Caches external space-news feeds for fast loading and rate-limit protection.
- **API Endpoints:**
  - `GET /api/health` — Live service health check
  - `GET /api/tonight/news` — Cached Spaceflight News v4 dispatches
  - `GET / POST / DELETE /api/observations` — Observation Log CRUD
  - `POST /api/guide/chat` — Sky-context-aware Gemini AI chat endpoint

---

## 🛰️ External Data Sources & Credits

| Source | Used On | Data / Experience |
| :--- | :--- | :--- |
| [Open-Meteo](https://open-meteo.com/) | Tonight's Sky | Real-time cloud cover, visibility, humidity, temperature, sunset/sunrise, and city geocoding |
| [Astronomy Engine](https://github.com/cosinekitty/astronomy) | Tonight's Sky | On-device ephemeris math for Moon phase, illumination %, and planet/deep-sky positions |
| [BigDataCloud](https://www.bigdatacloud.com/) | Tonight's Sky | Reverse geocoding GPS coordinates into city/country names |
| [Spaceflight News API v4](https://spaceflightnewsapi.net/) | Tonight's Sky | Live space journalism & NASA APOD dispatches |
| [NASA's Eyes on the Solar System](https://eyes.nasa.gov/apps/solar-system/#/home) | Tonight's Sky (Learn) | Real-time 3D solar system and active NASA mission visualization |
| [Stellarium Web](https://stellarium-web.org/) | My Sky | Full-screen interactive planetarium star map |
| [LCO VirtualSky](https://virtualsky.lco.global/) | Observation Log | Coordinate-centered celestial sky viewport |
| [Google Gemini API](https://ai.google.dev/) | Space Guide | Conversational AI astronomy assistant (`gemini-3.5-flash-lite`) |

---

## 📁 Project Structure

```text
SpaceExplorer2.0/
├── backend/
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
