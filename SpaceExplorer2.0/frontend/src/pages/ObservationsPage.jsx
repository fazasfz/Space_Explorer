import { useCallback, useEffect, useMemo, useState } from 'react';
import ConfirmModal from '../components/ConfirmModal';
import EmptyState from '../components/EmptyState';
import ObservationsChart from '../components/ObservationsChart';
import SlidePanel from '../components/SlidePanel';
import { useToast } from '../context/ToastContext';
import {
  addObservation,
  deleteObservation,
  formatDate,
  getObservations
} from '../services/api';

const TONIGHT_SUGGESTIONS = [
  { name: 'M42 Orion Nebula', type: 'Nebula', mag: '4.0', visibility: 'Excellent' },
  { name: 'Jupiter', type: 'Planet', mag: '-2.5', visibility: 'High Alt' },
  { name: 'Andromeda Galaxy (M31)', type: 'Galaxy', mag: '3.4', visibility: 'Faint' },
  { name: 'Pleiades Cluster (M45)', type: 'Star Cluster', mag: '1.6', visibility: 'Excellent' }
];

const TYPE_ICONS = {
  Planet: '🪐',
  Star: '⭐',
  Galaxy: '🌌',
  Nebula: '🌫️',
  Comet: '☄️',
  Satellite: '🛰️',
  Other: '🔭'
};

function getLocalDatetimeString() {
  const localTime = new Date();
  localTime.setMinutes(localTime.getMinutes() - localTime.getTimezoneOffset());
  return localTime.toISOString().slice(0, 16);
}

function getSeeingColor(seeingVal) {
  const map = {
    excellent: '#00ff88',
    good: 'var(--accent-primary)',
    poor: 'var(--accent-warn)'
  };
  return map[(seeingVal || 'good').toLowerCase()] || 'var(--text-secondary)';
}

export default function ObservationsPage() {
  const { showToast } = useToast();

  const [observations, setObservations] = useState([]);
  const [coords, setCoords] = useState({ lat: '33.2639', lon: '73.3035', label: '' });
  const [panelOpen, setPanelOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  // Inline form state
  const [inlineForm, setInlineForm] = useState({
    target: '',
    equipment: '',
    location: '',
    weather: '',
    photo: '',
    notes: ''
  });

  // Slide-in panel detailed form state
  const [panelForm, setPanelForm] = useState({
    object: '',
    objectType: '',
    constellation: '',
    datetime: getLocalDatetimeString(),
    location: '',
    equipment: '',
    photoUrl: '',
    seeing: 'good',
    bortle: 5,
    notes: '',
    rating: 3
  });

  const loadObservations = useCallback(async () => {
    const data = await getObservations();
    setObservations(Array.isArray(data) ? data : []);
  }, []);

  useEffect(() => {
    loadObservations();
  }, [loadObservations]);

  useEffect(() => {
    if (!navigator.geolocation) {
      setCoords((prev) => ({ ...prev, label: 'Global Range Vector' }));
      setInlineForm((prev) => (prev.location ? prev : { ...prev, location: 'Global Range Vector' }));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(4);
        const lon = pos.coords.longitude.toFixed(4);
        const formatted = `LAT: ${lat}° / LON: ${lon}°`;
        setCoords({ lat, lon, label: formatted });
        setInlineForm((prev) => (prev.location ? prev : { ...prev, location: formatted }));
      },
      () => {
        setCoords((prev) => ({ ...prev, label: 'Global Range Vector' }));
        setInlineForm((prev) =>
          prev.location ? prev : { ...prev, location: 'Global Range Vector' }
        );
      }
    );
  }, []);

  const stats = useMemo(() => {
    const total = observations.length;
    let favorite = '—';
    if (total > 0) {
      const counts = {};
      observations.forEach((o) => {
        const type = o.objectType || o.type || 'Other';
        counts[type] = (counts[type] || 0) + 1;
      });
      const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
      favorite = top ? top[0] : '—';
    }
    const excellentCount = observations.filter(
      (o) => typeof o.seeing === 'string' && o.seeing.toLowerCase() === 'excellent'
    ).length;
    return { total, favorite, excellentCount };
  }, [observations]);

  const handleOpenPanel = () => {
    setPanelForm({
      object: '',
      objectType: '',
      constellation: '',
      datetime: getLocalDatetimeString(),
      location: coords.label || 'Global Range Vector',
      equipment: '',
      photoUrl: '',
      seeing: 'good',
      bortle: 5,
      notes: '',
      rating: 3
    });
    setPanelOpen(true);
  };

  const handleInlineSubmit = async (e) => {
    e.preventDefault();
    const target = inlineForm.target.trim();
    if (!target) return;

    const weather = inlineForm.weather.trim() || 'Clear Sky';
    const notesText = inlineForm.notes.trim() || 'No notes appended.';
    const locationText = inlineForm.location.trim() || coords.label || 'Global Range Vector';

    const newRecord = {
      id: `obs-${Date.now()}`,
      object: target,
      objectName: target,
      objectType: 'Other',
      equipment: inlineForm.equipment.trim() || 'Bare Eye / Binoculars',
      location: locationText,
      locationName: locationText,
      notes: `[Atmosphere: ${weather}] ${notesText}`,
      photoUrl: inlineForm.photo.trim(),
      seeing: 'good',
      bortle: 5,
      bortleScale: 5,
      rating: 4,
      datetime: new Date().toISOString(),
      observedAt: new Date().toISOString()
    };

    await addObservation(newRecord);
    showToast(`Observation of ${target} logged!`, 'success');
    setInlineForm({
      target: '',
      equipment: '',
      location: coords.label || '',
      weather: '',
      photo: '',
      notes: ''
    });
    await loadObservations();
  };

  const handlePanelSubmit = async (e) => {
    e.preventDefault();
    if (!panelForm.object.trim() || !panelForm.objectType) return;

    const payload = {
      id: `obs-${Date.now()}`,
      object: panelForm.object.trim(),
      objectName: panelForm.object.trim(),
      objectType: panelForm.objectType,
      constellation: panelForm.constellation.trim(),
      datetime: panelForm.datetime || new Date().toISOString(),
      observedAt: panelForm.datetime || new Date().toISOString(),
      location: panelForm.location.trim() || 'Global Range Vector',
      locationName: panelForm.location.trim() || 'Global Range Vector',
      equipment: panelForm.equipment.trim() || 'Bare Eye / Binoculars',
      photoUrl: panelForm.photoUrl.trim(),
      seeing: panelForm.seeing,
      bortle: Number(panelForm.bortle) || 5,
      bortleScale: Number(panelForm.bortle) || 5,
      notes: panelForm.notes.trim() || 'No notes appended.',
      rating: Number(panelForm.rating) || 3
    };

    await addObservation(payload);
    setPanelOpen(false);
    showToast(`Observation of ${payload.objectName} logged!`, 'success');
    await loadObservations();
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;
    await deleteObservation(deleteTargetId);
    setDeleteTargetId(null);
    showToast('Observation deleted', 'warning');
    await loadObservations();
  };

  const skyIframeSrc = `https://virtualsky.lco.global/embed/index.html?longitude=${coords.lon}&latitude=${coords.lat}&projection=stereo&constellations=true&constellationlabels=true&showposition=false&showdate=false&gradient=true`;

  return (
    <div id="page-observations" className="page active">
      <div className="page-header">
        <h1 className="glow-text">Observation Log</h1>
        <p>Personal sky observations, deep-space journal, and real-time celestial coordinates</p>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 'var(--space-lg)',
          marginBottom: 'var(--space-lg)'
        }}
      >
        {/* Left Column: Sky Map + Inline Form */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
          <div
            className="card card-brackets"
            style={{
              background: 'rgba(20,24,35,0.4)',
              padding: 'var(--space-md)',
              border: '1px solid var(--border-subtle)'
            }}
          >
            <h3
              style={{
                fontFamily: 'var(--font-heading)',
                color: '#fff',
                fontSize: '1.1rem',
                marginBottom: 'var(--space-sm)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              🌌 LIVE CELESTIAL RANGE VECTOR
            </h3>
            <p
              style={{
                color: 'var(--text-dim)',
                fontSize: '0.75rem',
                fontFamily: 'var(--font-mono)',
                marginBottom: 'var(--space-md)'
              }}
            >
              STELLARIUM DATA CORE ROUTED TO VIEWPORT TELEMETRY
            </p>

            <div
              className="viewport-telemetry-container"
              style={{
                position: 'relative',
                width: '100%',
                height: '360px',
                background: '#000',
                border: '1px solid var(--border-subtle)',
                borderRadius: '4px',
                overflow: 'hidden'
              }}
            >
              <iframe
                id="stellarium-viewport"
                title="Live Celestial Range Vector"
                src={skyIframeSrc}
                style={{ width: '100%', height: '100%', border: 'none', overflow: 'hidden' }}
                loading="lazy"
                allow="geolocation"
                scrolling="no"
              />
            </div>
          </div>

          <div
            className="card card-brackets"
            style={{
              background: 'rgba(20,24,35,0.4)',
              padding: 'var(--space-md)',
              border: '1px solid var(--border-subtle)'
            }}
          >
            <h3
              style={{
                fontFamily: 'var(--font-heading)',
                color: '#fff',
                fontSize: '1.1rem',
                marginBottom: 'var(--space-xs)'
              }}
            >
              ✏️ RECORD NEW CELESTIAL ENCOUNTER
            </h3>
            <p
              style={{
                color: 'var(--accent-primary)',
                fontSize: '0.7rem',
                fontFamily: 'var(--font-mono)',
                marginBottom: 'var(--space-md)'
              }}
            >
              TRANSMIT OBSERVATION LOGS INTO THE FIELD ARRAY
            </p>

            <form
              id="obs-log-form"
              onSubmit={handleInlineSubmit}
              style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-sm)' }}>
                <div>
                  <label
                    htmlFor="obs-target"
                    style={{
                      display: 'block',
                      fontSize: '0.7rem',
                      color: 'var(--text-secondary)',
                      fontFamily: 'var(--font-mono)',
                      marginBottom: '4px'
                    }}
                  >
                    TARGET OBJECT *
                  </label>
                  <input
                    type="text"
                    id="obs-target"
                    required
                    value={inlineForm.target}
                    onChange={(e) => setInlineForm((f) => ({ ...f, target: e.target.value }))}
                    placeholder="e.g., Orion Nebula (M42)"
                    style={{
                      width: '100%',
                      background: 'rgba(10,14,22,0.8)',
                      border: '1px solid var(--border-subtle)',
                      color: '#fff',
                      padding: '8px',
                      fontSize: '0.85rem',
                      borderRadius: '4px'
                    }}
                  />
                </div>
                <div>
                  <label
                    htmlFor="obs-equipment"
                    style={{
                      display: 'block',
                      fontSize: '0.7rem',
                      color: 'var(--text-secondary)',
                      fontFamily: 'var(--font-mono)',
                      marginBottom: '4px'
                    }}
                  >
                    APPARATUS OPTICAL GEAR *
                  </label>
                  <input
                    type="text"
                    id="obs-equipment"
                    required
                    value={inlineForm.equipment}
                    onChange={(e) => setInlineForm((f) => ({ ...f, equipment: e.target.value }))}
                    placeholder="e.g., 8-inch Dobson Reflector"
                    style={{
                      width: '100%',
                      background: 'rgba(10,14,22,0.8)',
                      border: '1px solid var(--border-subtle)',
                      color: '#fff',
                      padding: '8px',
                      fontSize: '0.85rem',
                      borderRadius: '4px'
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-sm)' }}>
                <div>
                  <label
                    htmlFor="obs-location"
                    style={{
                      display: 'block',
                      fontSize: '0.7rem',
                      color: 'var(--text-secondary)',
                      fontFamily: 'var(--font-mono)',
                      marginBottom: '4px'
                    }}
                  >
                    COORDINATES / POSITION LOG
                  </label>
                  <input
                    type="text"
                    id="obs-location"
                    value={inlineForm.location}
                    onChange={(e) => setInlineForm((f) => ({ ...f, location: e.target.value }))}
                    placeholder="Detecting telemetry location..."
                    style={{
                      width: '100%',
                      background: 'rgba(10,14,22,0.8)',
                      border: '1px solid var(--border-subtle)',
                      color: '#fff',
                      padding: '8px',
                      fontSize: '0.85rem',
                      borderRadius: '4px'
                    }}
                  />
                </div>
                <div>
                  <label
                    htmlFor="obs-weather"
                    style={{
                      display: 'block',
                      fontSize: '0.7rem',
                      color: 'var(--text-secondary)',
                      fontFamily: 'var(--font-mono)',
                      marginBottom: '4px'
                    }}
                  >
                    ATMOSPHERIC INDEX
                  </label>
                  <input
                    type="text"
                    id="obs-weather"
                    value={inlineForm.weather}
                    onChange={(e) => setInlineForm((f) => ({ ...f, weather: e.target.value }))}
                    placeholder="e.g., Clear Sky, Stable Seeing"
                    style={{
                      width: '100%',
                      background: 'rgba(10,14,22,0.8)',
                      border: '1px solid var(--border-subtle)',
                      color: '#fff',
                      padding: '8px',
                      fontSize: '0.85rem',
                      borderRadius: '4px'
                    }}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="obs-photo"
                  style={{
                    display: 'block',
                    fontSize: '0.7rem',
                    color: 'var(--text-secondary)',
                    fontFamily: 'var(--font-mono)',
                    marginBottom: '4px'
                  }}
                >
                  ASTROPHOTOGRAPHY LINK (IMAGE URL)
                </label>
                <input
                  type="url"
                  id="obs-photo"
                  value={inlineForm.photo}
                  onChange={(e) => setInlineForm((f) => ({ ...f, photo: e.target.value }))}
                  placeholder="https://images.unsplash.com/..."
                  style={{
                    width: '100%',
                    background: 'rgba(10,14,22,0.8)',
                    border: '1px solid var(--border-subtle)',
                    color: '#fff',
                    padding: '8px',
                    fontSize: '0.85rem',
                    borderRadius: '4px'
                  }}
                />
              </div>

              <div>
                <label
                  htmlFor="obs-notes"
                  style={{
                    display: 'block',
                    fontSize: '0.7rem',
                    color: 'var(--text-secondary)',
                    fontFamily: 'var(--font-mono)',
                    marginBottom: '4px'
                  }}
                >
                  FIELD DESCRIPTIVE ANALYSIS
                </label>
                <textarea
                  id="obs-notes"
                  rows={3}
                  value={inlineForm.notes}
                  onChange={(e) => setInlineForm((f) => ({ ...f, notes: e.target.value }))}
                  placeholder="Describe star clustering configurations or nebula visual features..."
                  style={{
                    width: '100%',
                    background: 'rgba(10,14,22,0.8)',
                    border: '1px solid var(--border-subtle)',
                    color: '#fff',
                    padding: '8px',
                    fontSize: '0.85rem',
                    borderRadius: '4px',
                    resize: 'none',
                    fontFamily: 'inherit'
                  }}
                />
              </div>

              <button
                type="submit"
                style={{
                  background: 'transparent',
                  border: '1px solid var(--accent-primary)',
                  color: 'var(--accent-primary)',
                  padding: '10px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  borderRadius: '4px',
                  marginTop: '4px',
                  fontWeight: 'bold'
                }}
              >
                ⚡ COMMIT JOURNAL ENTRY
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Stats + Tonight's Sightings + Monthly Chart + Journal Log Matrix */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-sm)' }}>
            <div
              className="card"
              style={{
                padding: 'var(--space-sm)',
                textAlign: 'center',
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid var(--border-subtle)'
              }}
            >
              <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>
                TOTAL LOGS
              </div>
              <div
                id="obs-stat-total"
                style={{ fontSize: '1.4rem', fontWeight: 'bold', color: 'var(--accent-primary)' }}
              >
                {stats.total}
              </div>
            </div>
            <div
              className="card"
              style={{
                padding: 'var(--space-sm)',
                textAlign: 'center',
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid var(--border-subtle)'
              }}
            >
              <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>
                FAVORITE TYPE
              </div>
              <div
                id="obs-stat-fav"
                style={{
                  fontSize: '1rem',
                  fontWeight: 'bold',
                  color: '#fff',
                  marginTop: '4px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}
              >
                {stats.favorite}
              </div>
            </div>
            <div
              className="card"
              style={{
                padding: 'var(--space-sm)',
                textAlign: 'center',
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid var(--border-subtle)'
              }}
            >
              <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>
                CONDITIONS
              </div>
              <div
                id="obs-stat-best"
                style={{ fontSize: '1rem', fontWeight: 'bold', color: '#00ff88', marginTop: '4px' }}
              >
                {stats.excellentCount} excellent
              </div>
            </div>
          </div>

          <div
            className="card card-brackets"
            style={{
              background: 'rgba(20,24,35,0.4)',
              padding: 'var(--space-md)',
              border: '1px solid var(--border-subtle)'
            }}
          >
            <h3
              style={{
                fontFamily: 'var(--font-heading)',
                color: '#fff',
                fontSize: '1.1rem',
                marginBottom: 'var(--space-xs)'
              }}
            >
              ✨ VISIBLE TONIGHT SIGHTINGS
            </h3>
            <ul
              id="tonights-targets-list"
              style={{
                listStyle: 'none',
                padding: 0,
                margin: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--space-xs)'
              }}
            >
              {TONIGHT_SUGGESTIONS.map((item) => (
                <li
                  key={item.name}
                  className="suggestion-item"
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: 'var(--space-xs) var(--space-sm)',
                    borderBottom: '1px solid rgba(255,255,255,0.03)',
                    fontSize: '0.85rem'
                  }}
                >
                  <div>
                    <h5 style={{ margin: 0, color: '#fff', fontWeight: 600 }}>{item.name}</h5>
                    <span
                      style={{
                        fontSize: '0.7rem',
                        color: 'var(--text-dim)',
                        fontFamily: 'var(--font-mono)'
                      }}
                    >
                      {item.type}
                    </span>
                  </div>
                  <div
                    style={{
                      textAlign: 'right',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.75rem'
                    }}
                  >
                    <div style={{ color: 'var(--accent-primary)' }}>Mag {item.mag}</div>
                    <div style={{ color: 'var(--text-dim)', fontSize: '0.65rem' }}>
                      {item.visibility}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div
            className="card card-brackets"
            style={{
              background: 'rgba(20,24,35,0.4)',
              padding: 'var(--space-md)',
              border: '1px solid var(--border-subtle)'
            }}
          >
            <h3
              style={{
                fontFamily: 'var(--font-heading)',
                color: '#fff',
                fontSize: '1rem',
                marginBottom: 'var(--space-sm)'
              }}
            >
              📊 OBSERVATIONS PER MONTH
            </h3>
            <ObservationsChart observations={observations} />
          </div>

          <div
            className="card card-brackets"
            style={{
              background: 'rgba(20,24,35,0.2)',
              padding: 'var(--space-md)',
              border: '1px solid var(--border-subtle)',
              flexGrow: 1
            }}
          >
            <h3
              style={{
                fontFamily: 'var(--font-heading)',
                color: '#fff',
                fontSize: '1.1rem',
                marginBottom: 'var(--space-md)'
              }}
            >
              📒 JOURNAL SECTOR LOG MATRIX
            </h3>

            <div
              id="obs-cards"
              style={{
                maxHeight: '480px',
                overflowY: 'auto',
                paddingRight: '4px',
                display: 'grid',
                gap: 'var(--space-md)'
              }}
            >
              {observations.length === 0 ? (
                <EmptyState
                  title="No Observations Yet"
                  description="Start logging your night sky observations!"
                  actionLabel="Log Observation"
                  onAction={handleOpenPanel}
                />
              ) : (
                observations.map((o, i) => {
                  const obsId = String(o._id || o.id || i);
                  const seeingVal = typeof o.seeing === 'string' ? o.seeing : 'good';
                  const seeingColor = getSeeingColor(seeingVal);
                  const rawDate = o.observedAt || o.datetime || o.date || new Date().toISOString();
                  const displayDate = formatDate(String(rawDate).split('T')[0]);
                  const photoUrl = o.photoUrl || o.photo || '';
                  const displayName = o.objectName || o.object || o.targetName || 'Unknown Object';
                  const displayLocation = o.locationName || o.location || o.coordinates || 'Global Range';
                  const typeKey = o.objectType || o.type || 'Other';
                  const ratingVal = Number(o.rating) || 3;

                  return (
                    <div
                      key={obsId}
                      className="card card-brackets obs-card animate-in"
                      style={{
                        animationDelay: `${i * 50}ms`,
                        marginBottom: 'var(--space-sm)',
                        padding: 'var(--space-md)',
                        background: 'rgba(20,24,35,0.4)',
                        border: '1px solid var(--border-subtle)'
                      }}
                    >
                      {photoUrl ? (
                        <div
                          className="card-img-frame"
                          style={{
                            width: '100%',
                            height: '140px',
                            marginBottom: 'var(--space-sm)',
                            border: '1px solid var(--border-subtle)',
                            borderRadius: '4px',
                            background: `url('${photoUrl}') center/cover no-repeat`
                          }}
                        />
                      ) : null}

                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: 'var(--space-sm)',
                          marginBottom: 'var(--space-sm)'
                        }}
                      >
                        <div style={{ fontSize: '1.6rem' }}>{TYPE_ICONS[typeKey] || '🔭'}</div>
                        <div>
                          <div
                            className="obs-object"
                            style={{ fontWeight: 'bold', fontSize: '1.1rem', color: '#fff' }}
                          >
                            {displayName}
                          </div>
                          <div
                            className="obs-equip"
                            style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}
                          >
                            🔭 {o.equipment || 'Bare Eye / Binoculars'}
                          </div>
                        </div>
                        <div style={{ marginLeft: 'auto' }}>
                          <span className="star-display">
                            {[1, 2, 3, 4, 5].map((n) => (
                              <span key={n} className={n <= ratingVal ? 'star-filled' : 'star-empty'}>
                                ★
                              </span>
                            ))}
                          </span>
                        </div>
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          gap: 'var(--space-sm)',
                          marginBottom: 'var(--space-sm)',
                          flexWrap: 'wrap'
                        }}
                      >
                        <span
                          className="badge"
                          style={{
                            background: `${seeingColor}22`,
                            color: seeingColor,
                            borderColor: `${seeingColor}44`,
                            fontSize: '0.7rem',
                            padding: '2px 6px',
                            borderRadius: '4px'
                          }}
                        >
                          SEEING: {seeingVal.toUpperCase()}
                        </span>
                        <span
                          className="badge low"
                          style={{
                            background: 'rgba(255,255,255,0.05)',
                            color: 'var(--text-secondary)',
                            fontSize: '0.7rem',
                            padding: '2px 6px',
                            borderRadius: '4px'
                          }}
                        >
                          BORTLE {o.bortleScale || o.bortle || 5}
                        </span>
                        <span
                          className="badge completed"
                          style={{
                            background: 'rgba(0,212,255,0.1)',
                            color: 'var(--accent-primary)',
                            fontSize: '0.7rem',
                            padding: '2px 6px',
                            borderRadius: '4px'
                          }}
                        >
                          {typeKey.toUpperCase()}
                        </span>
                        {o.constellation ? (
                          <span
                            className="badge spatial"
                            style={{
                              background: 'rgba(155,89,182,0.1)',
                              color: '#9b59b6',
                              fontSize: '0.7rem',
                              padding: '2px 6px',
                              borderRadius: '4px'
                            }}
                          >
                            🌌 {o.constellation}
                          </span>
                        ) : null}
                      </div>

                      <div
                        className="obs-notes"
                        style={{
                          fontSize: '0.85rem',
                          color: 'var(--text-secondary)',
                          marginBottom: 'var(--space-sm)',
                          lineHeight: 1.4
                        }}
                      >
                        {o.notes || 'No notes appended.'}
                      </div>

                      <div
                        className="obs-footer"
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          borderTop: '1px dashed var(--border-subtle)',
                          paddingTop: 'var(--space-xs)',
                          fontSize: '0.75rem',
                          color: 'var(--text-dim)'
                        }}
                      >
                        <div
                          style={{
                            maxWidth: '70%',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          📍 {displayLocation}
                        </div>
                        <div className="obs-datetime">{displayDate}</div>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--accent-warn)',
                            cursor: 'pointer',
                            fontSize: '1.1rem',
                            padding: '0 4px'
                          }}
                          aria-label={`Delete observation ${displayName}`}
                          onClick={() => setDeleteTargetId(obsId)}
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        className="fab"
        onClick={handleOpenPanel}
        aria-label="Log observation"
        title="Log Observation"
      >
        +
      </button>

      <SlidePanel
        isOpen={panelOpen}
        title="Log New Observation"
        onClose={() => setPanelOpen(false)}
      >
        <form id="add-obs-form" onSubmit={handlePanelSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="panel-object">
              Object Name
            </label>
            <input
              id="panel-object"
              className="form-input"
              value={panelForm.object}
              onChange={(e) => setPanelForm((f) => ({ ...f, object: e.target.value }))}
              placeholder="e.g., Jupiter, M42, Andromeda"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="panel-type">
              Object Type
            </label>
            <select
              id="panel-type"
              className="form-select"
              value={panelForm.objectType}
              onChange={(e) => setPanelForm((f) => ({ ...f, objectType: e.target.value }))}
              required
            >
              <option value="">Select type</option>
              <option value="Planet">Planet</option>
              <option value="Star">Star</option>
              <option value="Galaxy">Galaxy</option>
              <option value="Nebula">Nebula</option>
              <option value="Comet">Comet</option>
              <option value="Satellite">Satellite</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="panel-constellation">
              Target Constellation (Optional)
            </label>
            <input
              id="panel-constellation"
              className="form-input"
              value={panelForm.constellation}
              onChange={(e) => setPanelForm((f) => ({ ...f, constellation: e.target.value }))}
              placeholder="e.g., Orion, Ursa Major"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="panel-datetime">
              Date &amp; Time
            </label>
            <input
              id="panel-datetime"
              className="form-input"
              type="datetime-local"
              value={panelForm.datetime}
              onChange={(e) => setPanelForm((f) => ({ ...f, datetime: e.target.value }))}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="panel-location">
              Observation Location / Coordinates
            </label>
            <input
              id="panel-location"
              className="form-input"
              value={panelForm.location}
              onChange={(e) => setPanelForm((f) => ({ ...f, location: e.target.value }))}
              placeholder="Detecting position coordinates..."
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="panel-equipment">
              Equipment Apparatus Used
            </label>
            <input
              id="panel-equipment"
              className="form-input"
              value={panelForm.equipment}
              onChange={(e) => setPanelForm((f) => ({ ...f, equipment: e.target.value }))}
              placeholder="e.g., Celestron 8-inch SCT, Bare Eye"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="panel-photo">
              Astrophotography Image Vector Link (Optional)
            </label>
            <input
              id="panel-photo"
              className="form-input"
              type="url"
              value={panelForm.photoUrl}
              onChange={(e) => setPanelForm((f) => ({ ...f, photoUrl: e.target.value }))}
              placeholder="https://images.example.com/nebula.jpg"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Seeing Conditions</label>
            <div className="toggle-group">
              {['poor', 'good', 'excellent'].map((level) => (
                <button
                  key={level}
                  type="button"
                  className={`toggle-btn${panelForm.seeing === level ? ' active' : ''}`}
                  onClick={() => setPanelForm((f) => ({ ...f, seeing: level }))}
                >
                  {level.charAt(0).toUpperCase() + level.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="bortle-range">
              Sky Darkness (Bortle Scale 1–9)
            </label>
            <input
              id="bortle-range"
              className="form-range"
              type="range"
              min="1"
              max="9"
              value={panelForm.bortle}
              onChange={(e) => setPanelForm((f) => ({ ...f, bortle: Number(e.target.value) }))}
            />
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.75rem',
                color: 'var(--accent-primary)',
                textAlign: 'right'
              }}
            >
              {panelForm.bortle}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="panel-notes">
              Field Notes
            </label>
            <textarea
              id="panel-notes"
              className="form-textarea"
              value={panelForm.notes}
              onChange={(e) => setPanelForm((f) => ({ ...f, notes: e.target.value }))}
              placeholder="What did you observe? Track visual clarity, dust lanes, or alignment angles..."
              style={{ minHeight: '90px' }}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Sighting Rating</label>
            <div className="star-rating">
              {[1, 2, 3, 4, 5].map((n) => (
                <span
                  key={n}
                  role="button"
                  tabIndex={0}
                  className={`star${n <= panelForm.rating ? ' active' : ''}`}
                  onClick={() => setPanelForm((f) => ({ ...f, rating: n }))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setPanelForm((f) => ({ ...f, rating: n }));
                    }
                  }}
                >
                  ★
                </span>
              ))}
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-full">
            🔭 LOG ENTRY TRANSMISSION
          </button>
        </form>
      </SlidePanel>

      <ConfirmModal
        isOpen={Boolean(deleteTargetId)}
        title="Confirm Action"
        message="Delete this observation?"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
}

