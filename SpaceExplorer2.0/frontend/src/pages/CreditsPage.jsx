import { useState } from 'react';

const DATA_SOURCES = [
  {
    id: 'open-meteo',
    name: 'Open-Meteo Weather & Geocoding API',
    icon: '☁️',
    usedIn: 'Tonight',
    category: 'Live Weather & Sky Conditions',
    whatIsFetched:
      'Real-time cloud cover percentage, atmospheric visibility range (km), temperature, humidity, daily sunset/sunrise times, and worldwide city coordinate lookup.',
    endpoint: 'api.open-meteo.com · geocoding-api.open-meteo.com',
    credit: 'Open-Meteo — Free open-source weather data (CC BY 4.0).',
    url: 'https://open-meteo.com/'
  },
  {
    id: 'astronomy-engine',
    name: 'Astronomy Engine',
    icon: '🌕',
    usedIn: 'Tonight',
    category: 'Ephemeris & Celestial Math',
    whatIsFetched:
      'High-precision on-device calculations for exact Moon phase, lunar illumination %, and live altitude & compass direction of planets, bright stars, and deep-sky objects.',
    endpoint: 'Client-side ephemeris library (astronomy-engine)',
    credit: 'Created by Don Cross — Open-source astronomy library (MIT License).',
    url: 'https://github.com/cosinekitty/astronomy'
  },
  {
    id: 'bigdatacloud',
    name: 'BigDataCloud Reverse Geocoding',
    icon: '📍',
    usedIn: 'Tonight',
    category: 'Location Resolution',
    whatIsFetched:
      'Translates browser GPS latitude and longitude into city and country names along with urban locality context used to estimate initial Bortle light pollution.',
    endpoint: 'api.bigdatacloud.net/data/reverse-geocode-client',
    credit: 'BigDataCloud Client-Side Reverse Geocoding API.',
    url: 'https://www.bigdatacloud.com/'
  },
  {
    id: 'snapi',
    name: 'Spaceflight News API (SNAPI v4)',
    icon: '📰',
    usedIn: 'Tonight',
    category: 'This Week in Space',
    whatIsFetched:
      'Latest space news dispatches, NASA Astronomy Picture of the Day articles, mission summaries, publication dates, and imagery — cached through our Express backend.',
    endpoint: 'api.spaceflightnewsapi.net/v4/articles/',
    credit: 'Spaceflight News API — Aggregating NASA, ESA, Spaceflight Now & space press.',
    url: 'https://spaceflightnewsapi.net/'
  },
  {
    id: 'nasa-eyes',
    name: "NASA's Eyes on the Solar System",
    icon: '🪐',
    usedIn: 'Tonight',
    category: 'Interactive 3D Learning',
    whatIsFetched:
      'Real-time 3D interactive visualization of planets, moons, asteroids, and active spacecraft trajectories driven by authentic NASA/JPL mission data.',
    endpoint: 'eyes.nasa.gov/apps/solar-system/#/home',
    credit: 'NASA / Jet Propulsion Laboratory (JPL-Caltech).',
    url: 'https://eyes.nasa.gov/apps/solar-system/#/home'
  },
  {
    id: 'stellarium',
    name: 'Stellarium Web Planetarium',
    icon: '🌌',
    usedIn: 'My Sky',
    category: 'Interactive Star Map',
    whatIsFetched:
      'Full-viewport real-time sky map displaying stars, constellations, planets, deep-sky catalogs, and orbital satellites.',
    endpoint: 'stellarium-web.org',
    credit: 'Noctua Software & the Stellarium Open-Source Planetarium Community.',
    url: 'https://stellarium-web.org/'
  },
  {
    id: 'virtualsky',
    name: 'LCO VirtualSky',
    icon: '🔭',
    usedIn: 'Observation Log',
    category: 'Celestial Range Viewport',
    whatIsFetched:
      'Embedded interactive sky chart centered dynamically on the observer’s GPS coordinates with constellation overlays.',
    endpoint: 'virtualsky.lco.global/embed/index.html',
    credit: 'Las Cumbres Observatory (LCO) & Stuart Lowe.',
    url: 'https://virtualsky.lco.global/'
  },
  {
    id: 'gemini',
    name: 'Google Gemini API (gemini-3.5-flash-lite)',
    icon: '✨',
    usedIn: 'Space Guide',
    category: 'AI Astronomy Assistant',
    whatIsFetched:
      'Generates conversational, plain-English astronomy answers tailored to your location, Moon phase, cloud cover, and tonight’s visible sky targets via our Express backend.',
    endpoint: 'POST /api/guide/chat → @google/genai',
    credit: 'Google AI — Gemini Developer API.',
    url: 'https://ai.google.dev/'
  }
];

const CORE_TECH = [
  {
    name: 'MongoDB & Mongoose',
    role: 'Persists Observation Log entries and caches news feeds',
    url: 'https://www.mongodb.com/'
  },
  {
    name: 'Chart.js',
    role: 'Renders monthly observation statistics bar charts',
    url: 'https://www.chartjs.org/'
  },
  {
    name: 'tsParticles',
    role: 'Powers the interactive twinkling starfield canvas',
    url: 'https://particles.js.org/'
  },
  {
    name: 'Browser Geolocation API',
    role: 'Reads on-device coordinates with your permission for local sky math',
    url: 'https://developer.mozilla.org/en-US/docs/Web/API/Geolocation_API'
  }
];

const PAGE_FILTERS = ['All', 'Tonight', 'My Sky', 'Observation Log', 'Space Guide'];

export default function CreditsPage() {
  const [selectedFilter, setSelectedFilter] = useState('All');

  const visibleSources =
    selectedFilter === 'All'
      ? DATA_SOURCES
      : DATA_SOURCES.filter((item) => item.usedIn === selectedFilter);

  return (
    <div id="page-credits" className="page active credits-page">
      <header className="credits-hero">
        <span className="tonight-eyebrow-pill">
          <span className="status-dot active" />
          OPEN SCIENCE &amp; TELEMETRY SOURCES
        </span>
        <h1 className="tonight-title">Cosmic Credits</h1>
        <p className="tonight-verdict">
          Every live forecast, star chart, space dispatch, and AI insight in SpaceExplorer 2.0 is
          powered by open astronomy APIs and scientific organizations.
        </p>
        <div className="tonight-section-rule" aria-hidden="true" />
      </header>

      <div className="credits-filter-bar" role="tablist" aria-label="Filter sources by page">
        {PAGE_FILTERS.map((filter) => (
          <button
            key={filter}
            type="button"
            role="tab"
            aria-selected={selectedFilter === filter}
            className={`credits-filter-pill${selectedFilter === filter ? ' active' : ''}`}
            onClick={() => setSelectedFilter(filter)}
          >
            {filter}
          </button>
        ))}
      </div>

      <section className="credits-grid" aria-label="External data sources">
        {visibleSources.map((src) => (
          <article key={src.id} className="card card-brackets credit-card">
            <div className="credit-card-top">
              <div className="credit-icon" aria-hidden="true">
                {src.icon}
              </div>
              <div className="credit-heading">
                <div className="credit-badges">
                  <span className="badge completed">{src.usedIn}</span>
                  <span className="badge low">{src.category}</span>
                </div>
                <h2 className="credit-name">{src.name}</h2>
              </div>
            </div>

            <p className="credit-desc">{src.whatIsFetched}</p>

            <div className="credit-endpoint mono">
              <span>SOURCE</span> {src.endpoint}
            </div>

            <div className="credit-footer">
              <span className="credit-attribution">{src.credit}</span>
              <a
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary btn-sm credit-link"
              >
                Visit ↗
              </a>
            </div>
          </article>
        ))}
      </section>

      <section className="tonight-section">
        <div className="tonight-section-header">
          <span className="tonight-section-eyebrow">
            <span className="status-dot active" />
            PLATFORM INFRASTRUCTURE
          </span>
          <h2 className="tonight-section-title">Open-Source Libraries &amp; Storage</h2>
          <p className="tonight-section-sub">
            Core web tools supporting charts, live backgrounds, and data persistence
          </p>
          <div className="tonight-section-rule" aria-hidden="true" />
        </div>

        <div className="credits-tech-grid">
          {CORE_TECH.map((tech) => (
            <a
              key={tech.name}
              href={tech.url}
              target="_blank"
              rel="noopener noreferrer"
              className="card credit-tech-card"
            >
              <div className="credit-tech-top">
                <h3>{tech.name}</h3>
                <span className="news-read-link">↗</span>
              </div>
              <p>{tech.role}</p>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}

