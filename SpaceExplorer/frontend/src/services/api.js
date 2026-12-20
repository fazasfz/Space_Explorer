// ============================================================
// SpaceExplorer 2.0 — Production Integrated API Layer (React)
// Tonight (News) · Observation Log · Space Guide (Gemini)
// ============================================================

const SERVER_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const LOCAL_OBS_KEY = 'spaceexplorer_observations';

// ── Observations (/api/observations) ───────────────────────────

export function getLocalObservations() {
  try {
    const raw = localStorage.getItem(LOCAL_OBS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveLocalObservations(list) {
  localStorage.setItem(LOCAL_OBS_KEY, JSON.stringify(list));
}

export async function getObservations() {
  try {
    const response = await fetch(`${SERVER_URL}/observations`);
    if (response.ok) {
      const data = await response.json();
      return Array.isArray(data) ? data : [];
    }
  } catch (err) {
    console.warn('Observation API offline, falling back to local storage:', err);
  }
  return getLocalObservations();
}

export async function addObservation(data) {
  try {
    const response = await fetch(`${SERVER_URL}/observations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        objectName: data.objectName || data.object,
        objectType: data.objectType || 'Other',
        constellation: data.constellation || '',
        observedAt: data.observedAt || data.datetime || new Date().toISOString(),
        locationName: data.locationName || data.location || '',
        equipment: data.equipment || '',
        seeing: data.seeing || 'good',
        bortleScale: Number(data.bortleScale ?? data.bortle ?? 5),
        photoUrl: data.photoUrl || '',
        notes: data.notes || '',
        rating: Number(data.rating ?? 3)
      })
    });
    if (response.ok) {
      return await response.json();
    }
  } catch (err) {
    console.warn('Observation save API offline, persisting locally:', err);
  }

  const localList = getLocalObservations();
  const record = { ...data, id: data.id || `obs-${Date.now()}` };
  localList.unshift(record);
  saveLocalObservations(localList);
  return record;
}

export async function updateObservation(id, data) {
  const body = {
    objectName: data.objectName || data.object,
    objectType: data.objectType || 'Other',
    constellation: data.constellation || '',
    locationName: data.locationName || data.location || '',
    equipment: data.equipment || '',
    seeing: data.seeing || 'good',
    bortleScale: Number(data.bortleScale ?? data.bortle ?? 5),
    photoUrl: data.photoUrl || '',
    notes: data.notes || '',
    rating: Number(data.rating ?? 3)
  };

  try {
    const response = await fetch(`${SERVER_URL}/observations/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    if (response.ok) {
      return await response.json();
    }
  } catch (err) {
    console.warn('Observation update API offline, updating locally:', err);
  }

  const localList = getLocalObservations().map((item) =>
    String(item._id || item.id) === String(id) ? { ...item, ...data, ...body } : item
  );
  saveLocalObservations(localList);
  return { ...data, ...body, id };
}

export async function deleteObservation(id) {
  try {
    const response = await fetch(`${SERVER_URL}/observations/${id}`, {
      method: 'DELETE'
    });
    if (response.ok) {
      return await response.json();
    }
  } catch (err) {
    console.warn('Observation delete API offline, removing locally:', err);
  }

  const localList = getLocalObservations().filter(
    (item) => String(item._id || item.id) !== String(id)
  );
  saveLocalObservations(localList);
  return { deleted: true, id };
}

// ── Tonight's Content (/api/tonight) ───────────────────────────

export async function fetchSpaceNewsAPI() {
  try {
    const response = await fetch(`${SERVER_URL}/tonight/news`);
    if (response.ok) {
      return await response.json();
    }
  } catch (err) {
    console.warn('Backend news endpoint offline, trying Spaceflight News API directly:', err);
  }

  try {
    const res = await fetch('https://api.spaceflightnewsapi.net/v4/articles/?limit=5');
    if (res.ok) {
      const raw = await res.json();
      return {
        updatedAt: new Date().toISOString(),
        articles: (raw.results || []).map((item) => ({
          id: String(item.id),
          title: item.title,
          summary: item.summary,
          url: item.url,
          imageUrl: item.image_url,
          newsSite: item.news_site,
          publishedAt: item.published_at
        }))
      };
    }
  } catch {
    // Fall through to backup
  }

  return {
    updatedAt: new Date().toISOString(),
    articles: [
      {
        id: 'offline-1',
        title: 'Space Observatories Monitor Active Solar Maximum',
        summary:
          'Heightened solar activity continues driving vivid aurora displays across mid-latitude skies.',
        url: 'https://science.nasa.gov/sun/',
        imageUrl:
          'https://images.unsplash.com/photo-1532693322450-2cb5c511067d?auto=format&fit=crop&w=900&q=80',
        newsSite: 'NASA Science',
        publishedAt: new Date().toISOString()
      }
    ],
    isFallback: true
  };
}

// ── Space Guide AI Chatbot (/api/guide/chat) ───────────────────

export async function sendSpaceGuideMessageAPI(messages, skyContext = null) {
  const response = await fetch(`${SERVER_URL}/guide/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages, skyContext })
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || 'Space Guide could not respond right now.');
  }
  return data.reply;
}

export function formatDate(dateStr) {
  if (!dateStr) return 'N/A';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return String(dateStr);
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}
