import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchSpaceNewsAPI, formatDate } from '../services/api';
import {
  BORTLE_DESCRIPTIONS,
  calculateMoonPhase,
  calculateTonightTargets,
  computeVisibilityScore,
  fetchSkyWeather,
  reverseGeocode,
  saveSkyContext,
  searchCities
} from '../services/skyCalculator';

const DEFAULT_COORDS = { lat: 33.6844, lon: 73.0479, label: 'Islamabad, Pakistan' };

function formatTimeShort(isoStr) {
  if (!isoStr) return '—';
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function TonightPage() {
  const navigate = useNavigate();

  // Location & sky hero state
  const [location, setLocation] = useState(DEFAULT_COORDS);
  const [locating, setLocating] = useState(false);
  const [showCitySearch, setShowCitySearch] = useState(false);
  const [cityQuery, setCityQuery] = useState('');
  const [cityResults, setCityResults] = useState([]);
  const [searchingCity, setSearchingCity] = useState(false);

  const [bortle, setBortle] = useState(6);
  const [weather, setWeather] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [viewMode, setViewMode] = useState('nakedEye'); // 'nakedEye' | 'telescope'

  // Section 2: Space News state
  const [news, setNews] = useState([]);
  const [newsLoading, setNewsLoading] = useState(true);

  // Section 3: Learn (NASA Eyes on the Solar System)
  const [showSolarPreview, setShowSolarPreview] = useState(false);

  const loadWeatherForCoords = useCallback(async (lat, lon) => {
    setWeatherLoading(true);
    const data = await fetchSkyWeather(lat, lon);
    setWeather(data);
    setWeatherLoading(false);
  }, []);

  const detectCurrentLocation = useCallback(() => {
    if (!navigator.geolocation) {
      loadWeatherForCoords(DEFAULT_COORDS.lat, DEFAULT_COORDS.lon);
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lon = Number(pos.coords.longitude.toFixed(4));
        const geo = await reverseGeocode(lat, lon);
        setLocation({ lat, lon, label: geo.label });
        setBortle(geo.estimatedBortle);
        setLocating(false);
        loadWeatherForCoords(lat, lon);
      },
      () => {
        setLocating(false);
        loadWeatherForCoords(DEFAULT_COORDS.lat, DEFAULT_COORDS.lon);
      },
      { timeout: 8000 }
    );
  }, [loadWeatherForCoords]);

  useEffect(() => {
    detectCurrentLocation();

    fetchSpaceNewsAPI()
      .then((res) => setNews(res?.articles || []))
      .finally(() => setNewsLoading(false));
  }, [detectCurrentLocation]);

  // Debounced city search
  useEffect(() => {
    if (!showCitySearch || cityQuery.trim().length < 2) {
      setCityResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setSearchingCity(true);
      const results = await searchCities(cityQuery);
      setCityResults(results);
      setSearchingCity(false);
    }, 300);
    return () => clearTimeout(timer);
  }, [cityQuery, showCitySearch]);

  const moon = useMemo(() => calculateMoonPhase(new Date()), []);

  const targets = useMemo(
    () => calculateTonightTargets(location.lat, location.lon, bortle),
    [location.lat, location.lon, bortle]
  );

  const visibility = useMemo(
    () => computeVisibilityScore(weather?.cloudCover ?? 20, bortle, moon.illumination),
    [weather?.cloudCover, bortle, moon.illumination]
  );

  const bortleInfo = BORTLE_DESCRIPTIONS[bortle] || BORTLE_DESCRIPTIONS[6];

  // Persist sky context snapshot so Space Guide AI knows tonight's sky
  useEffect(() => {
    saveSkyContext({
      locationName: location.label,
      lat: location.lat,
      lon: location.lon,
      bortle,
      cloudCover: weather?.cloudCover ?? null,
      moonPhase: moon.name,
      moonIllumination: moon.illumination,
      nakedEye: targets.nakedEye.slice(0, 6).map((t) => `${t.name} (${t.direction})`),
      telescope: targets.telescope.slice(0, 6).map((t) => `${t.name} (${t.direction})`)
    });
  }, [location, bortle, weather?.cloudCover, moon, targets]);

  const handleSelectCity = (city) => {
    setLocation({ lat: city.lat, lon: city.lon, label: city.label });
    setBortle(city.estimatedBortle);
    setShowCitySearch(false);
    setCityQuery('');
    setCityResults([]);
    loadWeatherForCoords(city.lat, city.lon);
  };

  const askGuideAbout = (question) => {
    navigate(`/guide?q=${encodeURIComponent(question)}`);
  };

  const activeTargets = viewMode === 'nakedEye' ? targets.nakedEye : targets.telescope;
  const leadStory = news[0] || null;
  const moreStories = news.slice(1, 5);

  return (
    <div id="page-tonight" className="page active tonight-page">
      {/* ═══════════════════════════════════════════════════════════
          SECTION 1: INTERACTIVE TONIGHT'S SKY HERO
         ═══════════════════════════════════════════════════════════ */}
      <section className="tonight-hero card card-brackets">
        <div className="tonight-hero-header">
          <span className="tonight-eyebrow-pill">
            <span className="status-dot active" />
            {targets.isPreview ? 'TONIGHT AT 9:00 PM PREVIEW' : 'LIVE SKY TELEMETRY'}
          </span>

          <h1 className="tonight-title">Tonight&apos;s Sky</h1>

          <p className="tonight-verdict">{visibility.summary}</p>

          <div className="tonight-location-row">
            <span className="tonight-location-pill">
              📍 {locating ? 'Locating your sky...' : location.label}
            </span>
            <span
              className="tonight-score-pill mono"
              style={{ borderColor: `${visibility.color}55`, color: visibility.color }}
            >
              {weatherLoading ? 'CHECKING SKY' : `${visibility.score}/100 · ${visibility.rating.toUpperCase()}`}
            </span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={detectCurrentLocation}
              disabled={locating}
            >
              {locating ? 'Detecting...' : 'Auto GPS'}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setShowCitySearch((s) => !s)}
            >
              {showCitySearch ? 'Close' : 'Change City'}
            </button>
          </div>
        </div>

        {showCitySearch ? (
          <div className="city-search-box">
            <input
              type="text"
              className="form-input"
              placeholder="Search any city (e.g., Lahore, Tokyo, London, Cairo)..."
              value={cityQuery}
              onChange={(e) => setCityQuery(e.target.value)}
              aria-label="Search city"
              autoFocus
            />
            {searchingCity ? (
              <div className="city-search-hint">Searching locations...</div>
            ) : cityResults.length > 0 ? (
              <ul className="city-search-results">
                {cityResults.map((c) => (
                  <li key={c.id}>
                    <button
                      type="button"
                      className="city-result-btn"
                      onClick={() => handleSelectCity(c)}
                    >
                      <span>{c.label}</span>
                      <span className="mono">Bortle ~{c.estimatedBortle}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : cityQuery.trim().length >= 2 ? (
              <div className="city-search-hint">No matching cities found.</div>
            ) : null}
          </div>
        ) : null}

        {/* 4 Key Sky Metric Cards */}
        <div className="tonight-metrics-grid">
          <div className="sky-metric-tile">
            <div className="sky-metric-head">
              <span>☁️ Sky Visibility</span>
              <strong className="mono" style={{ color: visibility.color }}>
                {weather ? `${100 - weather.cloudCover}% Clear` : '—'}
              </strong>
            </div>
            <div className="sky-metric-sub">
              {weather
                ? `${weather.cloudCover}% clouds · ${weather.visibilityKm} km range`
                : 'Loading live weather...'}
            </div>
          </div>

          <div className="sky-metric-tile">
            <div className="sky-metric-head">
              <span>💡 Light Pollution</span>
              <strong className="mono" style={{ color: bortleInfo.color }}>
                Bortle {bortle}
              </strong>
            </div>
            <div className="sky-metric-sub">
              {bortleInfo.label} (up to mag {bortleInfo.limitMag})
            </div>
          </div>

          <div className="sky-metric-tile">
            <div className="sky-metric-head">
              <span>{moon.emoji} Moon Phase</span>
              <strong className="mono" style={{ color: 'var(--accent-gold)' }}>
                {moon.illumination}%
              </strong>
            </div>
            <div className="sky-metric-sub">{moon.name}</div>
          </div>

          <div className="sky-metric-tile">
            <div className="sky-metric-head">
              <span>🌅 Sunset / Temp</span>
              <strong className="mono" style={{ color: 'var(--accent-primary)' }}>
                {weather ? `${weather.temperature}°C` : '—'}
              </strong>
            </div>
            <div className="sky-metric-sub">
              Sunset {formatTimeShort(weather?.sunset)} · Humidity {weather?.humidity ?? '—'}%
            </div>
          </div>
        </div>

        {/* Interactive Bortle Light Pollution Adjuster */}
        <div className="bortle-control">
          <div className="bortle-control-head">
            <label htmlFor="tonight-bortle-slider" className="form-label">
              Adjust Local Light Pollution (Bortle Scale)
            </label>
            <span className="mono" style={{ color: bortleInfo.color, fontSize: '0.78rem' }}>
              Class {bortle} · {bortleInfo.label}
            </span>
          </div>
          <input
            id="tonight-bortle-slider"
            type="range"
            min="1"
            max="9"
            value={bortle}
            onChange={(e) => setBortle(Number(e.target.value))}
            className="form-range bortle-slider"
          />
          <div className="bortle-scale-labels mono">
            <span>1 · Dark Sky</span>
            <span>5 · Suburban</span>
            <span>9 · Inner City</span>
          </div>
        </div>

        {/* Interactive Naked Eye vs Telescope Switcher */}
        <div className="tonight-targets-section">
          <div className="tonight-targets-header">
            <div className="toggle-group tonight-mode-toggle" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'nakedEye'}
                className={`toggle-btn${viewMode === 'nakedEye' ? ' active' : ''}`}
                onClick={() => setViewMode('nakedEye')}
              >
                👁️ Naked Eye ({targets.nakedEye.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'telescope'}
                className={`toggle-btn${viewMode === 'telescope' ? ' active' : ''}`}
                onClick={() => setViewMode('telescope')}
              >
                🔭 Needs Telescope ({targets.telescope.length})
              </button>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => navigate('/my-sky')}
            >
              Open My Sky Map →
            </button>
          </div>

          {activeTargets.length === 0 ? (
            <div className="tonight-empty-targets">
              Light pollution is very high for naked-eye targets right now — try switching to{' '}
              <strong>Needs Telescope</strong> or lowering the Bortle slider to simulate darker skies.
            </div>
          ) : (
            <div className="tonight-targets-grid">
              {activeTargets.map((obj) => (
                <article key={`${viewMode}-${obj.name}`} className="target-card">
                  <div className="target-card-top">
                    <span className="target-icon">{obj.icon}</span>
                    <div className="target-heading">
                      <h3>{obj.name}</h3>
                      <span className="target-type">{obj.type}</span>
                    </div>
                    <span className="target-dir mono">
                      {obj.direction} · {obj.altitude}°
                    </span>
                  </div>
                  <p className="target-tip">{obj.tip}</p>
                  <div className="target-card-footer">
                    <span className="mono target-mag">Mag {obj.mag}</span>
                    <button
                      type="button"
                      className="target-ask-btn"
                      onClick={() =>
                        askGuideAbout(
                          `How can I spot ${obj.name} in ${location.label} tonight and what makes it interesting?`
                        )
                      }
                    >
                      Ask Space Guide ✨
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          SECTION 2: THIS WEEK IN SPACE (NEWS DIGEST)
         ═══════════════════════════════════════════════════════════ */}
      <section className="tonight-section">
        <div className="tonight-section-header">
          <span className="tonight-section-eyebrow">
            <span className="status-dot active" />
            LIVE SPACE DISPATCH
          </span>
          <h2 className="tonight-section-title">This Week in Space</h2>
          <p className="tonight-section-sub">
            Latest cosmic discoveries, orbital missions, and astronomy headlines
          </p>
          <div className="tonight-section-rule" aria-hidden="true" />
        </div>

        {newsLoading ? (
          <div className="news-grid">
            {[1, 2, 3].map((n) => (
              <div key={n} className="card" style={{ minHeight: '180px' }}>
                <div className="skeleton skeleton-line wide" />
                <div className="skeleton skeleton-line" />
                <div className="skeleton skeleton-line short" />
              </div>
            ))}
          </div>
        ) : (
          <div className="news-layout">
            {leadStory ? (
              <a
                href={leadStory.url}
                target="_blank"
                rel="noopener noreferrer"
                className="card card-brackets news-lead-card"
              >
                {leadStory.imageUrl ? (
                  <div
                    className="news-lead-img"
                    style={{ backgroundImage: `url('${leadStory.imageUrl}')` }}
                  />
                ) : null}
                <div className="news-lead-body">
                  <div className="news-meta">
                    <span className="badge completed">{leadStory.newsSite}</span>
                    <span className="mono news-date">{formatDate(leadStory.publishedAt)}</span>
                  </div>
                  <h2 className="news-lead-title">{leadStory.title}</h2>
                  <p className="news-summary">{leadStory.summary}</p>
                  <span className="news-read-link">Read full dispatch ↗</span>
                </div>
              </a>
            ) : null}

            {moreStories.length > 0 ? (
              <div className="news-grid">
                {moreStories.map((article) => (
                  <a
                    key={article.id}
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="card news-card"
                  >
                    <div className="news-meta">
                      <span className="badge low">{article.newsSite}</span>
                      <span className="mono news-date">{formatDate(article.publishedAt)}</span>
                    </div>
                    <h3 className="news-card-title">{article.title}</h3>
                    <p className="news-card-summary">{article.summary}</p>
                    <span className="news-read-link">Read more ↗</span>
                  </a>
                ))}
              </div>
            ) : null}
          </div>
        )}
      </section>

      {/* ═══════════════════════════════════════════════════════════
          SECTION 3: LEARN (NASA EYES ON THE SOLAR SYSTEM)
         ═══════════════════════════════════════════════════════════ */}
      <section className="tonight-section">
        <div className="tonight-section-header">
          <span className="tonight-section-eyebrow">
            <span className="status-dot active" />
            INTERACTIVE 3D EXPLORATION
          </span>
          <h2 className="tonight-section-title">Learn</h2>
          <p className="tonight-section-sub">
            Explore planets, moons, asteroids, and live NASA missions in real-time 3D
          </p>
          <div className="tonight-section-rule" aria-hidden="true" />
        </div>

        <article className="card card-brackets learn-card">
          <div className="learn-card-main">
            <div className="learn-badge-row">
              <span className="badge completed">NASA EYES</span>
              <span className="mono learn-tag">REAL-TIME 3D SOLAR SYSTEM</span>
            </div>

            <h3 className="learn-title">NASA&apos;s Eyes on the Solar System</h3>
            <p className="learn-desc">
              Fly alongside real NASA spacecraft, zoom in on planets and moons, and watch how our
              solar system moves right now using authentic mission data.
            </p>

            <div className="learn-actions">
              <a
                href="https://eyes.nasa.gov/apps/solar-system/#/home"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                🪐 Open NASA Eyes 3D ↗
              </a>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowSolarPreview((v) => !v)}
              >
                {showSolarPreview ? 'Hide 3D Preview' : 'Preview 3D Here'}
              </button>
            </div>
          </div>

          {showSolarPreview ? (
            <div className="learn-preview-wrap">
              <iframe
                src="https://eyes.nasa.gov/apps/solar-system/#/home"
                title="NASA Eyes on the Solar System"
                className="learn-preview-iframe"
                loading="lazy"
                allowFullScreen
              />
            </div>
          ) : null}
        </article>
      </section>
    </div>
  );
}

