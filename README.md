# SpaceExplorer 2.0

**SpaceExplorer 2.0** is a mobile-first, full-stack astronomy and stargazing web application built with **React**, **Express**, **MongoDB Atlas**, and **Google Gemini AI**. It combines live local sky visibility calculations, real-time space journalism, an interactive Stellarium planetarium, a cloud-backed personal observation journal, an AI astronomy assistant, and transparent open-science credits inside a dark-glass mission-control interface.

> **Live Application:** [Open SpaceExplorer](https://space-explorer101.vercel.app)  
> **Open Source:** This repository is publicly open for anyone to explore, learn from, fork, and build upon.

---

## Table of Contents

1. [Project Vision & Design Philosophy](#project-vision--design-philosophy)
2. [Pages & Detailed Feature Breakdown](#pages--detailed-feature-breakdown)
3. [System Architecture & Data Flow](#system-architecture--data-flow)
4. [Backend REST API Reference](#backend-rest-api-reference)
5. [Database Design (MongoDB Atlas)](#database-design-mongodb-atlas)
6. [External Data Sources & Open-Science Credits](#external-data-sources--open-science-credits)
7. [Technology Stack & Cloud Deployment Architecture](#technology-stack--cloud-deployment-architecture)
8. [Project File Structure](#project-file-structure)
9. [Open Source](#open-source)

---

## Project Vision & Design Philosophy

SpaceExplorer 2.0 was designed so that both complete beginners and amateur astronomers can step outside, check what is visible in their exact sky tonight, explore constellations interactively, log their sightings, and ask plain-English space questions—all from one lightweight web app.

### Core Principles
- **Mobile-First Responsive Experience:** Built from small mobile screens upward. On viewports below `768px`, navigation switches to a fixed 5-tab bottom bar (`Tonight`, `My Sky`, `Log`, `Guide`, `Credits`) with safe-area padding. On tablets and desktops (`>= 768px`), navigation expands into a sleek hover-activated left sidebar.
- **Mission-Control Dark Glass Aesthetic:** Uses a deep-space palette (`#03040a` to `#0d1424`) accented with electric cyan (`#00d4ff`) and mint (`#00ffcc`), glassmorphism panels with subtle HUD corner brackets, a faint scanline texture, an interactive twinkling starfield (`tsParticles`), and a three-font typographic system (`Orbitron` for headings, `Inter` for body copy, `JetBrains Mono` for telemetry and coordinates).
- **Resilient & Offline-Graceful:** External APIs are protected with caching and clean fallback states. Observation logs persist to MongoDB Atlas and automatically fall back to browser `localStorage` if the network is temporarily unavailable.
- **Zero Clutter & Safe SPA Routing:** Clean URL routing via React Router paired with Vercel SPA rewrites (`vercel.json`) ensures refreshing or sharing any deep route never produces a `404`.

---

## Pages & Detailed Feature Breakdown

### 1. Tonight's Sky (`/tonight` — Default Landing Page `/`)

The home dashboard is organized into three focused sections:

#### Section A — Interactive "Tonight's Sky" Hero
- **Automatic GPS & Worldwide City Search:** Detects the user's coordinates via the Browser Geolocation API and resolves the city and country name using BigDataCloud Reverse Geocoding. Users who decline GPS—or want to preview another city anywhere on Earth—can open the inline city search powered by Open-Meteo Geocoding autocomplete.
- **Live Atmospheric & Sky Conditions:** Fetches real-time cloud cover percentage, atmospheric visibility range (km), temperature (°C), relative humidity (%), and daily sunset/sunrise times from Open-Meteo.
- **On-Device Astronomical Ephemeris (`astronomy-engine`):**
  - Calculates the exact **Moon Phase** (New Moon through Waning Crescent), lunar illumination percentage (`0–100%`), and phase angle.
  - Computes real-time horizon **altitude** and **compass direction** (`N`, `NE`, `E`, `SE`, `S`, `SW`, `W`, `NW`) for 7 solar-system planets (`Mercury`, `Venus`, `Mars`, `Jupiter`, `Saturn`, `Uranus`, `Neptune`) and 11 prominent stars and deep-sky objects (`Sirius`, `Vega`, `Betelgeuse`, `Pleiades M45`, `Andromeda M31`, `Orion Nebula M42`, `Beehive Cluster M44`, `Hercules Cluster M13`, `Lagoon Nebula M8`, `Ring Nebula M57`, and `Whirlpool Galaxy M51`).
  - During daytime hours (`06:00–18:00` local time), automatically previews **tonight's sky at 9:00 PM local time** so stargazers can plan ahead.
- **Dynamic Sky Visibility Score (`0–100`):** Combines live cloud cover, Bortle light-pollution class, and lunar glare into an overall viewing rating (`Excellent`, `Good`, `Fair`, `Poor`, or `Clouded Out`) with a plain-English verdict.
- **Interactive Bortle Light-Pollution Slider (Class 1–9):** Estimates an initial Bortle class from location metadata and lets users interactively drag across Classes `1` (Excellent Dark Sky) to `9` (Inner-City Sky). Adjusting the slider recalculates the visibility score and dynamically re-classifies visible targets in real time.
- **Naked Eye vs. Needs Telescope Switcher:** Separates above-horizon targets into objects visible with the **Naked Eye** versus objects requiring **Binoculars / Telescope**, displaying magnitude, direction, altitude, viewing tips, and a one-click **"Ask Space Guide"** button that opens the AI chatbot pre-loaded with a question about that specific object.
- **Sky Context Sync:** Automatically stores a lightweight snapshot of the user's current sky (location, Moon phase, cloud cover, Bortle scale, and visible targets) in `localStorage` so the Space Guide AI can give personalized local answers.

#### Section B — This Week in Space
- Magazine-style space journalism digest fetched through the Express backend from **Spaceflight News API v4**.
- Highlights a featured lead story (including NASA Astronomy Picture of the Day dispatches and major mission news) alongside a responsive grid of recent articles with source badges, publication dates, summaries, and direct links to full articles.

#### Section C — Learn (NASA's Eyes on the Solar System)
- Interactive 3D learning showcase linking directly to **NASA's Eyes on the Solar System**.
- Includes a **"Preview 3D Here"** toggle that lazily mounts the live interactive 3D NASA/JPL simulation inline without slowing down initial mobile page loads.

---

### 2. My Sky (`/my-sky`)
- Dedicated, distraction-free, edge-to-edge full-viewport **Stellarium Web** interactive planetarium.
- Allows users on mobile or desktop to pan, zoom, inspect constellations, track satellites, and explore planets and deep-sky catalogs in real time.

---

### 3. Observation Log (`/observations`)
A complete personal stargazing journal combining live sky tracking, structured logging, statistics, and visual analytics:
- **Live Celestial Range Vector:** Embedded **LCO VirtualSky** star chart dynamically centered on the user's live GPS coordinates.
- **Quick Inline Encounter Form:** Log a sighting directly on the page with target object, optical equipment, auto-detected coordinates, atmospheric index, astrophotography image URL, and descriptive field notes.
- **Detailed Slide-In Logging Panel (FAB `+` Button):** Opens a 480px slide-over drawer with full astronomy metadata: Object Name, Object Type (`Planet`, `Star`, `Galaxy`, `Nebula`, `Comet`, `Satellite`, `Other`), Constellation, Date & Time, Coordinates, Equipment, Image URL, Seeing Conditions toggle (`Poor` / `Good` / `Excellent`), Bortle Scale `1–9` slider, Field Notes, and interactive `1–5` Star Rating.
- **Live Statistics & Monthly Activity Chart:** Displays Total Logs, Favorite Object Type, Excellent Seeing Count, a *Visible Tonight Sightings* checklist, and a 6-month **Chart.js** bar chart of logged observations.
- **Journal Matrix & Safeguarded Deletion:** Renders observation cards with optional astrophotography thumbnails, color-coded seeing/Bortle/constellation badges, ratings, and a two-click confirmation modal with shake feedback before permanently deleting an entry.

---

### 4. Space Guide AI (`/guide`) + Persistent Floating Icon
- **Conversational Astronomy Assistant:** Powered by **Google Gemini (`gemini-3.5-flash-lite`)** through a secure Express backend proxy so API credentials are never exposed to the browser.
- **Sky-Aware Responses:** Automatically attaches the user's current sky context from Tonight's Sky (city, Moon phase, illumination, cloud cover, Bortle class, and tonight's visible targets) into Gemini's system instruction so questions like *"What can I see tonight?"* receive accurate local guidance.
- **Deep-Link & Starter Prompts:** Includes one-tap starter chips for beginners and supports `?q=...` URL queries triggered from object cards on Tonight's Sky.
- **Client-Side Chat Persistence:** Saves conversation history (up to 40 messages) in `localStorage` with a one-click **Clear Chat** control.
- **Always-Accessible Floating Launcher (`GuideFab`):** A persistent glowing Space Guide button stays accessible on every page (hidden only when already on `/guide`, and automatically stacked above the `+` button on `/observations` so buttons never overlap on mobile or desktop).

---

### 5. Cosmic Credits (`/credits`)
- Transparent data-attribution directory listing every external API, ephemeris library, planetarium embed, and core open-source package used across the app.
- Features interactive page filter pills (`All`, `Tonight`, `My Sky`, `Observation Log`, `Space Guide`), exact endpoints/data descriptions, credits, direct links to each provider, and a dedicated **Open-Source Libraries & Storage** section.

---

### Global Shell & Shared UI Elements
- **Header (`Header.jsx`):** Displays the active page title, a clickable **MET (Mission Elapsed Time)** session timer starting at `00:00:00` (click/tap to reset), and a system status notification button.
- **Toast System (`ToastContext.jsx`):** Stacked bottom-right (or full-width mobile) notifications for `success`, `error`, `warning`, and `info` events with an animated depleting progress bar.

---

## System Architecture & Data Flow

```text
┌───────────────────────────────────────────────────────────────────────────┐
│                     React 19 + Vite Frontend (Vercel)                     │
│  TonightPage · MySkyPage · ObservationsPage · SpaceGuidePage · Credits    │
├───────────────────────────────┬───────────────────────────────────────────┤
│ Direct Client-Side Services   │ Backend API Calls (VITE_API_URL)          │
│ • astronomy-engine (local)    │ • GET  /api/tonight/news                  │
│ • Open-Meteo Weather & Geo    │ • GET  /api/observations                  │
│ • BigDataCloud Reverse Geo    │ • POST /api/observations                  │
│ • Stellarium Web (iframe)     │ • DELETE /api/observations/:id            │
│ • LCO VirtualSky (iframe)     │ • POST /api/guide/chat                    │
│ • NASA Eyes 3D (link/iframe)  │ • GET  /api/health                        │
└───────────────────────────────┴─────────────────────┬─────────────────────┘
                                                      │ HTTPS (CORS Locked)
                                                      ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                     Node.js + Express 5 Backend (Render)                  │
│  server.js · routes/tonight.js · routes/observation.js · routes/guide.js  │
├──────────────────────────┬──────────────────────────┬─────────────────────┤
│ Spaceflight News API v4  │ Google Gemini API        │ MongoDB Atlas       │
│ (30-min cached news)     │ (@google/genai)          │ • Observation       │
│                          │ gemini-3.5-flash-lite    │ • DailyCache        │
└──────────────────────────┴──────────────────────────┴─────────────────────┘
```

### Browser Storage Keys (`localStorage`)
| Key | Purpose |
| :--- | :--- |
| `se_sky_context` | Shares Tonight's Sky summary (location, Moon phase, clouds, Bortle, targets) with Space Guide AI |
| `se_space_guide_chat` | Persists Space Guide AI chat history locally in the browser |
| `spaceexplorer_observations` | Offline fallback cache for Observation Log entries if the backend is unreachable |

---

## Backend REST API Reference

| Method | Endpoint | Description | Request / Response |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Service health check for monitoring | Returns `{ status: "ok", service: "SpaceExplorer 2.0 API" }` |
| `GET` | `/api/tonight/news` | Fetches latest space articles (cached 30 min in memory & MongoDB) | Returns `{ updatedAt, articles: [{ id, title, summary, url, imageUrl, newsSite, publishedAt }] }` |
| `GET` | `/api/observations` | Retrieves all saved observation logs sorted newest first | Returns array of `Observation` documents |
| `POST` | `/api/observations` | Saves a new observation record to MongoDB Atlas | Body: `{ objectName, objectType, constellation, observedAt, locationName, equipment, seeing, bortleScale, photoUrl, notes, rating }` → `201 Created` |
| `DELETE` | `/api/observations/:id` | Permanently deletes an observation by MongoDB `_id` | Returns `{ message: "Observation deleted.", id }` |
| `POST` | `/api/guide/chat` | Sends recent chat turns (up to 12) + optional `skyContext` to Gemini | Body: `{ messages, skyContext }` → Returns `{ reply }` |

### Security & Reliability Highlights
- **Server-Side API Keys:** `GEMINI_API_KEY` and `MONGO_URI` live exclusively on the Express backend.
- **Origin-Locked CORS:** Express restricts cross-origin requests to `FRONTEND_URL` (with automatic trailing-slash normalization) and local development origins.
- **Two-Tier News Caching:** `/api/tonight/news` checks in-memory cache first, then MongoDB `DailyCache`, then fetches Spaceflight News API v4—minimizing latency and external rate-limit risk.

---

## Database Design (MongoDB Atlas)

The application uses **MongoDB Atlas** via **Mongoose** with two collections:

### 1. `Observation` (`backend/models/Observation.js`)
Stores personal sky observation logs.
- **Fields:**
  - `objectName` (`String`, required) — Target name (e.g., `Orion Nebula (M42)`, `Jupiter`)
  - `objectType` (`String`, required, default `'Other'`) — `Planet`, `Star`, `Galaxy`, `Nebula`, `Comet`, `Satellite`, `Other`
  - `constellation` (`String`) — Optional constellation name
  - `observedAt` (`Date`, default `Date.now`) — Observation timestamp
  - `locationName` (`String`) — Coordinates or place name
  - `equipment` (`String`) — Telescope, binoculars, or naked eye
  - `seeing` (`Mixed`, default `'good'`) — `poor`, `good`, or `excellent`
  - `bortleScale` (`Number`, default `5`) — Sky darkness scale (`1–9`)
  - `photoUrl` (`String`) — Optional astrophotography image link
  - `notes` (`String`) — Observer field notes
  - `rating` (`Number`, default `3`) — Sighting rating (`1–5`)
- **Index:** `{ observedAt: -1 }` for fast reverse-chronological sorting.

### 2. `DailyCache` (`backend/models/DailyCache.js`)
Caches external API responses to reduce upstream calls and maintain fast response times.
- **Fields:** `key` (`String`, unique), `date` (`String`), `payload` (`Mixed`), `updatedAt` (`Date`).

---

## External Data Sources & Open-Science Credits

| Source | Used On | Purpose / Data Provided |
| :--- | :--- | :--- |
| [Open-Meteo Weather & Geocoding](https://open-meteo.com/) | Tonight's Sky | Live cloud cover, visibility, humidity, temperature, sunset/sunrise, and worldwide city coordinate lookup (CC BY 4.0) |
| [Astronomy Engine](https://github.com/cosinekitty/astronomy) | Tonight's Sky | On-device ephemeris math for Moon phase, illumination %, and planet/star/deep-sky positions (MIT License) |
| [BigDataCloud](https://www.bigdatacloud.com/) | Tonight's Sky | Client-side reverse geocoding from GPS coordinates to city/country names |
| [Spaceflight News API v4](https://spaceflightnewsapi.net/) | Tonight's Sky | Real-time space news & NASA APOD dispatches aggregated from NASA, ESA, and space press |
| [NASA's Eyes on the Solar System](https://eyes.nasa.gov/apps/solar-system/#/home) | Tonight's Sky (Learn) | Real-time 3D interactive solar system & NASA/JPL mission explorer |
| [Stellarium Web](https://stellarium-web.org/) | My Sky | Full-viewport interactive online planetarium star map |
| [LCO VirtualSky](https://virtualsky.lco.global/) | Observation Log | Coordinate-centered celestial sky viewport by Las Cumbres Observatory |
| [Google Gemini API](https://ai.google.dev/) | Space Guide | Conversational astronomy assistant (`gemini-3.5-flash-lite` via `@google/genai`) |
| [Chart.js](https://www.chartjs.org/) | Observation Log | Monthly observation statistics bar chart |
| [tsParticles](https://particles.js.org/) | Global | Interactive animated starfield backdrop |

---

## Technology Stack & Cloud Deployment Architecture

| Layer | Technology / Service |
| :--- | :--- |
| **Frontend Framework** | React 19, Vite 6, React Router 7 |
| **Astronomy & Visuals** | `astronomy-engine`, Chart.js 4, tsParticles 2 |
| **Backend Runtime** | Node.js, Express 5, CORS, Dotenv |
| **AI Integration** | Google Gen AI SDK (`@google/genai`, `gemini-3.5-flash-lite`) |
| **Database** | MongoDB Atlas (Mongoose 9) |
| **Frontend Hosting** | **Vercel** (`SpaceExplorer/frontend`, SPA rewrites via `vercel.json`) |
| **Backend Hosting** | **Render** (`SpaceExplorer/backend`, Web Service with `/api/health`) |

The live deployment uses a clean **split architecture**: Vercel serves the statically built React bundle globally over CDN, while Render hosts the Express REST API connected to MongoDB Atlas and Google Gemini.

---

## Project File Structure

```text
SpaceExplorer/
├── backend/
│   ├── .env.example                 # Environment variable template (PORT, MONGO_URI, GEMINI_API_KEY, FRONTEND_URL)
│   ├── config/
│   │   └── db.js                    # MongoDB Atlas connection manager
│   ├── models/
│   │   ├── DailyCache.js            # Cached external feed schema
│   │   └── Observation.js           # Indexed observation journal schema
│   ├── routes/
│   │   ├── guide.js                 # POST /api/guide/chat (Gemini AI + sky context)
│   │   ├── observation.js           # GET / POST / DELETE /api/observations
│   │   └── tonight.js               # GET /api/tonight/news (cached Spaceflight News v4)
│   ├── seed.js                      # Optional database seeding script for sample observations
│   ├── server.js                    # Express server entry point, CORS policy, health route
│   └── package.json
└── frontend/
    ├── .env.example                 # Frontend API URL template (VITE_API_URL)
    ├── index.html                   # SPA root mount & viewport metadata
    ├── vercel.json                  # SPA route rewrite rules for Vercel deployment
    ├── vite.config.js               # Vite bundler & dev API proxy configuration
    ├── package.json
    └── src/
        ├── App.jsx                  # Root router, layout shell, and global GuideFab
        ├── main.jsx                 # React entrypoint & stylesheet imports
        ├── context/
        │   └── ToastContext.jsx     # Global toast notification provider & stack
        ├── services/
        │   ├── api.js               # REST client for observations, news, and Space Guide
        │   └── skyCalculator.js     # astronomy-engine math, Open-Meteo, geocoding, sky scoring
        ├── components/
        │   ├── ConfirmModal.jsx     # Two-click safeguarded confirmation dialog
        │   ├── EmptyState.jsx       # Centered empty-list state component
        │   ├── GuideFab.jsx         # Persistent floating Space Guide launcher button
        │   ├── Header.jsx           # Top bar with dynamic title & clickable MET timer
        │   ├── Navigation.jsx       # Mobile 5-tab bottom bar + desktop hover sidebar
        │   ├── ObservationsChart.jsx# 6-month Chart.js observation activity chart
        │   ├── SlidePanel.jsx       # Slide-over form drawer with Escape/backdrop close
        │   └── Starfield.jsx        # Interactive tsParticles starfield background
        ├── pages/
        │   ├── TonightPage.jsx      # Page 1: Interactive Sky Hero, This Week in Space, Learn
        │   ├── MySkyPage.jsx        # Page 2: Full-viewport Stellarium Web planetarium
        │   ├── ObservationsPage.jsx # Page 3: Observation journal, VirtualSky, stats & chart
        │   ├── SpaceGuidePage.jsx   # Page 4: Sky-aware Gemini AI astronomy chat
        │   └── CreditsPage.jsx      # Page 5: Filterable external data sources & credits
        └── styles/
            ├── animations.css       # Keyframes, transitions, shimmer, pulse, and toast animations
            ├── base.css             # CSS custom properties, typography scale, global reset
            ├── components.css       # Glass cards, badges, buttons, forms, sliders, toasts
            ├── layout.css           # Mobile-first shell, bottom nav, sidebar, header, FABs
            └── pages.css            # Page-specific responsive layouts & breakpoints
```

---

## Open Source

SpaceExplorer 2.0 is open for anyone to inspect, learn from, fork, and adapt. Visit the live app at **[space-explorer101.vercel.app](https://space-explorer101.vercel.app)** or explore the source files directly in this repository.
