import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ConfirmModal from '../components/ConfirmModal';
import EmptyState from '../components/EmptyState';
import ObservationsChart from '../components/ObservationsChart';
import { useToast } from '../context/ToastContext';
import {
  addObservation,
  deleteObservation,
  formatDate,
  getObservations,
  updateObservation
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

function getSeeingColor(seeingVal) {
  const map = {
    excellent: '#00ff88',
    good: 'var(--accent-primary)',
    poor: 'var(--accent-warn)'
  };
  return map[(seeingVal || 'good').toLowerCase()] || 'var(--text-secondary)';
}

function createEmptyForm(locationLabel = '') {
  return {
    target: '',
    objectType: 'Other',
    constellation: '',
    equipment: '',
    location: locationLabel,
    seeing: 'good',
    bortle: 5,
    rating: 4,
    photo: '',
    notes: ''
  };
}

export default function ObservationsPage() {
  const { showToast } = useToast();

  const [observations, setObservations] = useState([]);
  const [coords, setCoords] = useState({ lat: '33.2639', lon: '73.3035', label: '' });
  const [form, setForm] = useState(() => createEmptyForm(''));
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  const formCardRef = useRef(null);
  const targetInputRef = useRef(null);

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
      setForm((prev) => (prev.location ? prev : { ...prev, location: 'Global Range Vector' }));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(4);
        const lon = pos.coords.longitude.toFixed(4);
        const formatted = `LAT: ${lat}° / LON: ${lon}°`;
        setCoords({ lat, lon, label: formatted });
        setForm((prev) => (prev.location ? prev : { ...prev, location: formatted }));
      },
      () => {
        setCoords((prev) => ({ ...prev, label: 'Global Range Vector' }));
        setForm((prev) => (prev.location ? prev : { ...prev, location: 'Global Range Vector' }));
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

  const scrollToForm = () => {
    formCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => targetInputRef.current?.focus(), 250);
  };

  const handleStartEdit = (obs) => {
    const id = String(obs._id || obs.id);
    setEditingId(id);
    setForm({
      target: obs.objectName || obs.object || obs.targetName || '',
      objectType: obs.objectType || obs.type || 'Other',
      constellation: obs.constellation || '',
      equipment: obs.equipment || '',
      location: obs.locationName || obs.location || obs.coordinates || coords.label || '',
      seeing: typeof obs.seeing === 'string' ? obs.seeing.toLowerCase() : 'good',
      bortle: Number(obs.bortleScale ?? obs.bortle ?? 5),
      rating: Number(obs.rating ?? 4),
      photo: obs.photoUrl || obs.photo || '',
      notes: obs.notes || ''
    });
    scrollToForm();
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm(createEmptyForm(coords.label || ''));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const target = form.target.trim();
    if (!target || submitting) return;

    setSubmitting(true);
    const locationText = form.location.trim() || coords.label || 'Global Range Vector';
    const payload = {
      object: target,
      objectName: target,
      objectType: form.objectType || 'Other',
      constellation: form.constellation.trim(),
      equipment: form.equipment.trim() || 'Bare Eye / Binoculars',
      location: locationText,
      locationName: locationText,
      notes: form.notes.trim() || 'No notes appended.',
      photoUrl: form.photo.trim(),
      seeing: form.seeing || 'good',
      bortle: Number(form.bortle) || 5,
      bortleScale: Number(form.bortle) || 5,
      rating: Number(form.rating) || 4
    };

    try {
      if (editingId) {
        await updateObservation(editingId, payload);
        showToast(`Observation of ${target} updated!`, 'success');
        setEditingId(null);
      } else {
        const nowIso = new Date().toISOString();
        await addObservation({
          ...payload,
          id: `obs-${Date.now()}`,
          datetime: nowIso,
          observedAt: nowIso
        });
        showToast(`Observation of ${target} logged!`, 'success');
      }

      setForm(createEmptyForm(coords.label || ''));
      await loadObservations();
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;
    await deleteObservation(deleteTargetId);
    if (editingId === deleteTargetId) {
      setEditingId(null);
      setForm(createEmptyForm(coords.label || ''));
    }
    setDeleteTargetId(null);
    showToast('Observation deleted', 'warning');
    await loadObservations();
  };

  const skyIframeSrc = `https://virtualsky.lco.global/embed/index.html?longitude=${coords.lon}&latitude=${coords.lat}&projection=stereo&constellations=true&constellationlabels=true&showposition=false&showdate=false&gradient=true`;

  const inputStyle = {
    width: '100%',
    background: 'rgba(10,14,22,0.8)',
    border: '1px solid var(--border-subtle)',
    color: '#fff',
    padding: '8px',
    fontSize: '0.85rem',
    borderRadius: '4px'
  };

  const labelStyle = {
    display: 'block',
    fontSize: '0.7rem',
    color: 'var(--text-secondary)',
    fontFamily: 'var(--font-mono)',
    marginBottom: '4px'
  };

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
        {/* Left Column: Sky Map + Unified Create / Update Form */}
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
            ref={formCardRef}
            className="card card-brackets"
            style={{
              background: 'rgba(20,24,35,0.4)',
              padding: 'var(--space-md)',
              border: editingId
                ? '1px solid var(--accent-primary)'
                : '1px solid var(--border-subtle)',
              boxShadow: editingId ? '0 0 24px rgba(0, 212, 255, 0.2)' : undefined
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '8px',
                marginBottom: 'var(--space-xs)'
              }}
            >
              <h3
                style={{
                  fontFamily: 'var(--font-heading)',
                  color: '#fff',
                  fontSize: '1.1rem',
                  margin: 0
                }}
              >
                {editingId ? '✏️ EDIT CELESTIAL ENCOUNTER' : '✏️ RECORD NEW CELESTIAL ENCOUNTER'}
              </h3>
              {editingId ? (
                <span className="badge active" style={{ flexShrink: 0 }}>
                  UPDATING
                </span>
              ) : null}
            </div>

            <p
              style={{
                color: 'var(--accent-primary)',
                fontSize: '0.7rem',
                fontFamily: 'var(--font-mono)',
                marginBottom: 'var(--space-md)'
              }}
            >
              {editingId
                ? 'MODIFY EXISTING OBSERVATION RECORD AND COMMIT CHANGES'
                : 'TRANSMIT OBSERVATION LOGS INTO THE FIELD ARRAY'}
            </p>

            <form
              id="obs-log-form"
              onSubmit={handleSubmit}
              style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-sm)' }}>
                <div>
                  <label htmlFor="obs-target" style={labelStyle}>
                    TARGET OBJECT *
                  </label>
                  <input
                    ref={targetInputRef}
                    type="text"
                    id="obs-target"
                    required
                    value={form.target}
                    onChange={(e) => setForm((f) => ({ ...f, target: e.target.value }))}
                    placeholder="e.g., Orion Nebula (M42)"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label htmlFor="obs-type" style={labelStyle}>
                    OBJECT TYPE
                  </label>
                  <select
                    id="obs-type"
                    value={form.objectType}
                    onChange={(e) => setForm((f) => ({ ...f, objectType: e.target.value }))}
                    style={inputStyle}
                  >
                    <option value="Planet">Planet</option>
                    <option value="Star">Star</option>
                    <option value="Galaxy">Galaxy</option>
                    <option value="Nebula">Nebula</option>
                    <option value="Comet">Comet</option>
                    <option value="Satellite">Satellite</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-sm)' }}>
                <div>
                  <label htmlFor="obs-equipment" style={labelStyle}>
                    APPARATUS OPTICAL GEAR *
                  </label>
                  <input
                    type="text"
                    id="obs-equipment"
                    required
                    value={form.equipment}
                    onChange={(e) => setForm((f) => ({ ...f, equipment: e.target.value }))}
                    placeholder="e.g., 8-inch Dobson Reflector"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label htmlFor="obs-constellation" style={labelStyle}>
                    CONSTELLATION (OPTIONAL)
                  </label>
                  <input
                    type="text"
                    id="obs-constellation"
                    value={form.constellation}
                    onChange={(e) => setForm((f) => ({ ...f, constellation: e.target.value }))}
                    placeholder="e.g., Orion, Ursa Major"
                    style={inputStyle}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-sm)' }}>
                <div>
                  <label htmlFor="obs-location" style={labelStyle}>
                    COORDINATES / POSITION LOG
                  </label>
                  <input
                    type="text"
                    id="obs-location"
                    value={form.location}
                    onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                    placeholder="Detecting telemetry location..."
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>SEEING CONDITIONS</label>
                  <div className="toggle-group">
                    {['poor', 'good', 'excellent'].map((level) => (
                      <button
                        key={level}
                        type="button"
                        className={`toggle-btn${form.seeing === level ? ' active' : ''}`}
                        onClick={() => setForm((f) => ({ ...f, seeing: level }))}
                      >
                        {level.charAt(0).toUpperCase() + level.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-sm)', alignItems: 'center' }}>
                <div>
                  <label htmlFor="obs-bortle" style={labelStyle}>
                    BORTLE SCALE (1–9):{' '}
                    <span style={{ color: 'var(--accent-primary)' }}>{form.bortle}</span>
                  </label>
                  <input
                    id="obs-bortle"
                    className="form-range"
                    type="range"
                    min="1"
                    max="9"
                    value={form.bortle}
                    onChange={(e) => setForm((f) => ({ ...f, bortle: Number(e.target.value) }))}
                  />
                </div>
                <div>
                  <label style={labelStyle}>SIGHTING RATING</label>
                  <div className="star-rating">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <span
                        key={n}
                        role="button"
                        tabIndex={0}
                        className={`star${n <= form.rating ? ' active' : ''}`}
                        onClick={() => setForm((f) => ({ ...f, rating: n }))}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setForm((f) => ({ ...f, rating: n }));
                          }
                        }}
                      >
                        ★
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="obs-photo" style={labelStyle}>
                  ASTROPHOTOGRAPHY LINK (IMAGE URL)
                </label>
                <input
                  type="url"
                  id="obs-photo"
                  value={form.photo}
                  onChange={(e) => setForm((f) => ({ ...f, photo: e.target.value }))}
                  placeholder="https://images.unsplash.com/..."
                  style={inputStyle}
                />
              </div>

              <div>
                <label htmlFor="obs-notes" style={labelStyle}>
                  FIELD DESCRIPTIVE ANALYSIS
                </label>
                <textarea
                  id="obs-notes"
                  rows={3}
                  value={form.notes}
                  onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                  placeholder="Describe star clustering configurations or nebula visual features..."
                  style={{ ...inputStyle, resize: 'none', fontFamily: 'inherit' }}
                />
              </div>

              <div style={{ display: 'flex', gap: 'var(--space-sm)', marginTop: '4px' }}>
                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    flex: 1,
                    background: editingId ? 'rgba(0, 212, 255, 0.14)' : 'transparent',
                    border: '1px solid var(--accent-primary)',
                    color: 'var(--accent-primary)',
                    padding: '10px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    borderRadius: '4px',
                    fontWeight: 'bold'
                  }}
                >
                  {submitting
                    ? 'SAVING...'
                    : editingId
                      ? '💾 UPDATE JOURNAL ENTRY'
                      : '⚡ COMMIT JOURNAL ENTRY'}
                </button>

                {editingId ? (
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={handleCancelEdit}
                    style={{ borderRadius: '4px' }}
                  >
                    Cancel
                  </button>
                ) : null}
              </div>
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
                  description="Start logging your night sky observations using the form on the left!"
                  actionLabel="Focus Log Form"
                  onAction={scrollToForm}
                />
              ) : (
                observations.map((o, i) => {
                  const obsId = String(o._id || o.id || i);
                  const isBeingEdited = editingId === obsId;
                  const seeingVal = typeof o.seeing === 'string' ? o.seeing : 'good';
                  const seeingColor = getSeeingColor(seeingVal);
                  const rawDate = o.observedAt || o.datetime || o.date || new Date().toISOString();
                  const displayDate = formatDate(String(rawDate).split('T')[0]);
                  const photoUrl = o.photoUrl || o.photo || '';
                  const displayName = o.objectName || o.object || o.targetName || 'Unknown Object';
                  const displayLocation =
                    o.locationName || o.location || o.coordinates || 'Global Range';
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
                        background: isBeingEdited
                          ? 'rgba(0, 212, 255, 0.08)'
                          : 'rgba(20,24,35,0.4)',
                        border: isBeingEdited
                          ? '1px solid var(--accent-primary)'
                          : '1px solid var(--border-subtle)'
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
                          gap: '8px',
                          borderTop: '1px dashed var(--border-subtle)',
                          paddingTop: 'var(--space-xs)',
                          fontSize: '0.75rem',
                          color: 'var(--text-dim)'
                        }}
                      >
                        <div
                          style={{
                            maxWidth: '52%',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          📍 {displayLocation}
                        </div>
                        <div className="obs-datetime">{displayDate}</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            style={{ padding: '3px 8px', fontSize: '0.65rem' }}
                            aria-label={`Edit observation ${displayName}`}
                            onClick={() => handleStartEdit(o)}
                          >
                            ✎ Edit
                          </button>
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
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>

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
