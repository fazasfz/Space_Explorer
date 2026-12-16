// ============================================================
// SpaceExplorer 2.0 — Tonight's Sky Calculator
// Uses astronomy-engine + Open-Meteo (free, no key) + Geolocation
// ============================================================

import * as Astronomy from 'astronomy-engine';

const SKY_CONTEXT_KEY = 'se_sky_context';

export const BORTLE_DESCRIPTIONS = {
  1: { label: 'Excellent Dark Sky', limitMag: 7.6, color: '#00ffcc' },
  2: { label: 'Typical Truly Dark Site', limitMag: 7.1, color: '#00ffcc' },
  3: { label: 'Rural Sky', limitMag: 6.6, color: '#00ff88' },
  4: { label: 'Rural / Suburban Transition', limitMag: 6.2, color: '#00ff88' },
  5: { label: 'Suburban Sky', limitMag: 5.6, color: '#00d4ff' },
  6: { label: 'Bright Suburban Sky', limitMag: 5.1, color: '#00d4ff' },
  7: { label: 'Suburban / Urban Transition', limitMag: 4.6, color: '#ffd700' },
  8: { label: 'City Sky', limitMag: 4.1, color: '#ff6b35' },
  9: { label: 'Inner-City Sky', limitMag: 3.5, color: '#ff3366' }
};

const PLANET_LIST = [
  {
    name: 'Venus',
    body: Astronomy.Body.Venus,
    icon: '✨',
    mag: -4.0,
    nakedEyeNote: 'Blazing bright "evening/morning star" — unmistakable even from bright cities.',
    telescopeNote: 'Shows crescent or gibbous phases like a miniature Moon.'
  },
  {
    name: 'Jupiter',
    body: Astronomy.Body.Jupiter,
    icon: '🪐',
    mag: -2.4,
    nakedEyeNote: 'Shines steadily with bright cream-white light — very easy to spot.',
    telescopeNote: 'Reveals cloud belts and all four bright Galilean moons.'
  },
  {
    name: 'Mars',
    body: Astronomy.Body.Mars,
    icon: '🔴',
    mag: 0.4,
    nakedEyeNote: 'Noticeable reddish-orange glow standing out from nearby stars.',
    telescopeNote: 'High magnification reveals its rusty disk and polar ice cap.'
  },
  {
    name: 'Saturn',
    body: Astronomy.Body.Saturn,
    icon: '🪐',
    mag: 0.6,
    nakedEyeNote: 'Steady golden-yellow point of light visible without optics.',
    telescopeNote: 'Shows its iconic ring system and largest moon Titan.'
  },
  {
    name: 'Mercury',
    body: Astronomy.Body.Mercury,
    icon: '☿️',
    mag: 0.2,
    nakedEyeNote: 'Low near the horizon shortly after sunset — needs a clear horizon.',
    telescopeNote: 'Small swift disk showing phases near maximum elongation.'
  },
  {
    name: 'Uranus',
    body: Astronomy.Body.Uranus,
    icon: '🔵',
    mag: 5.7,
    nakedEyeNote: 'Too faint from most cities — requires dark skies or optics.',
    telescopeNote: 'Appears as a crisp pale blue-green star-like disk through a telescope.',
    alwaysTelescope: true
  },
  {
    name: 'Neptune',
    body: Astronomy.Body.Neptune,
    icon: '🌌',
    mag: 7.8,
    nakedEyeNote: 'Invisible to the naked eye.',
    telescopeNote: 'Tiny deep-blue point visible with a 4-inch+ telescope.',
    alwaysTelescope: true
  }
];

// Curated catalog of iconic stars & deep-sky targets (RA in hours, Dec in degrees)
const DEEP_SKY_CATALOG = [
  {
    name: 'Sirius',
    type: 'Brightest Star',
    icon: '⭐',
    ra: 6.7525,
    dec: -16.7161,
    mag: -1.46,
    tip: 'Brightest star in the entire night sky — sparkles blue-white.'
  },
  {
    name: 'Vega',
    type: 'Bright Star',
    icon: '⭐',
    ra: 18.6156,
    dec: 38.7837,
    mag: 0.03,
    tip: 'Brilliant blue-white anchor star of the Summer Triangle.'
  },
  {
    name: 'Betelgeuse',
    type: 'Red Supergiant',
    icon: '🔥',
    ra: 5.9195,
    dec: 7.4071,
    mag: 0.5,
    tip: 'Distinctive orange-red shoulder star of Orion.'
  },
  {
    name: 'Pleiades (M45)',
    type: 'Open Star Cluster',
    icon: '✨',
    ra: 3.79,
    dec: 24.1167,
    mag: 1.6,
    tip: 'The famous Seven Sisters — looks like a tiny sparkling dipper.'
  },
  {
    name: 'Andromeda Galaxy (M31)',
    type: 'Spiral Galaxy',
    icon: '🌌',
    ra: 0.7123,
    dec: 41.2687,
    mag: 3.4,
    needsOpticsAboveBortle: 4,
    tip: 'Farthest object visible to the human eye (2.5M light-years); glowing oval core in binoculars.'
  },
  {
    name: 'Orion Nebula (M42)',
    type: 'Emission Nebula',
    icon: '🌫️',
    ra: 5.5881,
    dec: -5.3911,
    mag: 4.0,
    needsOpticsAboveBortle: 5,
    tip: 'Glowing stellar nursery in Orion’s sword; telescope reveals the 4-star Trapezium core.'
  },
  {
    name: 'Beehive Cluster (M44)',
    type: 'Open Star Cluster',
    icon: '✨',
    ra: 8.6733,
    dec: 19.6667,
    mag: 3.7,
    needsOpticsAboveBortle: 5,
    tip: 'Dozens of glittering stars in Cancer — breathtaking through binoculars.'
  },
  {
    name: 'Hercules Cluster (M13)',
    type: 'Globular Cluster',
    icon: '💫',
    ra: 16.6949,
    dec: 36.4613,
    mag: 5.8,
    alwaysTelescope: true,
    tip: 'Dense ball of 300,000 ancient stars — resolves into diamond dust in a telescope.'
  },
  {
    name: 'Lagoon Nebula (M8)',
    type: 'Emission Nebula',
    icon: '🌫️',
    ra: 18.0633,
    dec: -24.3833,
    mag: 6.0,
    alwaysTelescope: true,
    tip: 'Rich star-forming cloud in Sagittarius framed by young cluster stars.'
  },
  {
    name: 'Ring Nebula (M57)',
    type: 'Planetary Nebula',
    icon: '💍',
    ra: 18.8931,
    dec: 33.0292,
    mag: 8.8,
    alwaysTelescope: true,
    tip: 'Tiny glowing cosmic smoke ring in Lyra — classic small-telescope showcase.'
  },
  {
    name: 'Whirlpool Galaxy (M51)',
    type: 'Spiral Galaxy',
    icon: '🌀',
    ra: 13.4979,
    dec: 47.1952,
    mag: 8.4,
    alwaysTelescope: true,
    tip: 'Face-on spiral galaxy interacting with its companion — best in a 6-inch+ scope.'
  }
];

function azimuthToCompass(az) {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round(((az % 360) / 45)) % 8];
}

export function getTonightObservationDate() {
  const now = new Date();
  const hour = now.getHours();
  // If it's daytime (6 AM – 6 PM), calculate tonight's sky at 9:00 PM local time
  if (hour >= 6 && hour < 18) {
    const tonight = new Date(now);
    tonight.setHours(21, 0, 0, 0);
    return { date: tonight, isPreview: true };
  }
  return { date: now, isPreview: false };
}

export function calculateMoonPhase(date = new Date()) {
  const angle = Astronomy.MoonPhase(date); // 0..360 deg
  const illum = Astronomy.Illumination(Astronomy.Body.Moon, date);
  const illumination = Math.round((illum.phase_fraction || 0) * 100);

  let name = 'Full Moon';
  let emoji = '🌕';

  if (angle < 22.5 || angle >= 337.5) {
    name = 'New Moon';
    emoji = '🌑';
  } else if (angle < 67.5) {
    name = 'Waxing Crescent';
    emoji = '🌒';
  } else if (angle < 112.5) {
    name = 'First Quarter';
    emoji = '🌓';
  } else if (angle < 157.5) {
    name = 'Waxing Gibbous';
    emoji = '🌔';
  } else if (angle < 202.5) {
    name = 'Full Moon';
    emoji = '🌕';
  } else if (angle < 247.5) {
    name = 'Waning Gibbous';
    emoji = '🌖';
  } else if (angle < 292.5) {
    name = 'Last Quarter';
    emoji = '🌗';
  } else {
    name = 'Waning Crescent';
    emoji = '🌘';
  }

  return { name, emoji, illumination, angle: Math.round(angle) };
}

export function calculateTonightTargets(lat, lon, bortle = 6) {
  const { date, isPreview } = getTonightObservationDate();
  const observer = new Astronomy.Observer(lat, lon, 0);
  const bortleInfo = BORTLE_DESCRIPTIONS[bortle] || BORTLE_DESCRIPTIONS[6];

  const nakedEye = [];
  const telescope = [];

  // 1. Compute live planets
  PLANET_LIST.forEach((planet) => {
    try {
      const equ = Astronomy.Equator(planet.body, date, observer, true, true);
      const hor = Astronomy.Horizon(date, observer, equ.ra, equ.dec, 'normal');
      if (hor.altitude < 6) return;

      const entry = {
        name: planet.name,
        type: 'Planet',
        icon: planet.icon,
        altitude: Math.round(hor.altitude),
        direction: azimuthToCompass(hor.azimuth),
        mag: planet.mag
      };

      if (planet.alwaysTelescope || planet.mag > bortleInfo.limitMag) {
        telescope.push({ ...entry, tip: planet.telescopeNote });
      } else {
        nakedEye.push({ ...entry, tip: planet.nakedEyeNote });
        // Jupiter, Saturn, Mars are also awesome through telescopes
        if (['Jupiter', 'Saturn', 'Mars', 'Venus'].includes(planet.name)) {
          telescope.push({ ...entry, tip: planet.telescopeNote });
        }
      }
    } catch {
      // Ignore individual ephemeris error
    }
  });

  // 2. Compute stars & deep-sky objects
  DEEP_SKY_CATALOG.forEach((obj) => {
    try {
      const hor = Astronomy.Horizon(date, observer, obj.ra, obj.dec, 'normal');
      if (hor.altitude < 10) return;

      const entry = {
        name: obj.name,
        type: obj.type,
        icon: obj.icon,
        altitude: Math.round(hor.altitude),
        direction: azimuthToCompass(hor.azimuth),
        mag: obj.mag,
        tip: obj.tip
      };

      const needsOptics =
        obj.alwaysTelescope ||
        (obj.needsOpticsAboveBortle && bortle > obj.needsOpticsAboveBortle) ||
        obj.mag > bortleInfo.limitMag - 0.5;

      if (needsOptics) {
        telescope.push(entry);
      } else {
        nakedEye.push(entry);
      }
    } catch {
      // Ignore individual object error
    }
  });

  // Sort by highest altitude first
  nakedEye.sort((a, b) => b.altitude - a.altitude);
  telescope.sort((a, b) => b.altitude - a.altitude);

  return { nakedEye, telescope, isPreview, calculatedFor: date };
}

export function computeVisibilityScore(cloudCover, bortle, moonIllumination) {
  const cloudPenalty = (cloudCover ?? 25) * 0.65;
  const lightPenalty = Math.max(0, (bortle - 1) * 3.5);
  const moonPenalty = (moonIllumination ?? 50) * 0.12;
  const score = Math.max(5, Math.min(100, Math.round(100 - cloudPenalty - lightPenalty - moonPenalty)));

  let rating = 'Excellent';
  let color = '#00ff88';
  let summary = 'Crystal-clear dark skies — great night for both naked-eye and deep-sky viewing.';

  if (cloudCover >= 75) {
    rating = 'Clouded Out';
    color = '#ff3366';
    summary = 'Heavy cloud cover tonight. Try My Sky or Space Guide while waiting for clearings.';
  } else if (score >= 75) {
    rating = 'Excellent';
    color = '#00ff88';
    summary = 'Prime viewing conditions — crisp transparency for planets, stars, and nebulae.';
  } else if (score >= 55) {
    rating = 'Good';
    color = '#00d4ff';
    summary = 'Clear enough for bright planets, constellations, and lunar/cluster viewing.';
  } else if (score >= 35) {
    rating = 'Fair';
    color = '#ffd700';
    summary = 'Partial clouds or city glow — focus on the Moon, bright planets, and top stars.';
  } else {
    rating = 'Poor';
    color = '#ff6b35';
    summary = 'High clouds or strong glare tonight — only the brightest targets will pierce through.';
  }

  return { score, rating, color, summary };
}

export async function fetchSkyWeather(lat, lon) {
  try {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      `&current=cloud_cover,temperature_2m,relative_humidity_2m,visibility` +
      `&daily=sunset,sunrise&timezone=auto&forecast_days=1`;
    const response = await fetch(url);
    if (!response.ok) throw new Error('Open-Meteo unavailable');
    const data = await response.json();
    const current = data.current || {};
    const daily = data.daily || {};

    return {
      cloudCover: Math.round(current.cloud_cover ?? 20),
      humidity: Math.round(current.relative_humidity_2m ?? 45),
      temperature: Math.round(current.temperature_2m ?? 18),
      visibilityKm: current.visibility ? Number((current.visibility / 1000).toFixed(1)) : 16,
      sunset: daily.sunset?.[0] || null,
      sunrise: daily.sunrise?.[0] || null
    };
  } catch (err) {
    console.warn('Weather API unavailable, using clear-sky estimate:', err);
    return {
      cloudCover: 20,
      humidity: 48,
      temperature: 18,
      visibilityKm: 16,
      sunset: null,
      sunrise: null,
      isFallback: true
    };
  }
}

export async function reverseGeocode(lat, lon) {
  try {
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`;
    const response = await fetch(url);
    if (!response.ok) throw new Error('Reverse geocode failed');
    const data = await response.json();
    const city = data.city || data.locality || data.principalSubdivision || 'Your Location';
    const country = data.countryName || '';
    const label = country ? `${city}, ${country}` : city;

    // Heuristic Bortle estimate based on urban metadata (user can fine-tune interactively)
    let estimatedBortle = 5;
    if (data.city && data.locality && data.city === data.locality) {
      estimatedBortle = 7;
    } else if (data.city) {
      estimatedBortle = 6;
    } else {
      estimatedBortle = 4;
    }

    return { label, estimatedBortle };
  } catch {
    return {
      label: `${Number(lat).toFixed(2)}°, ${Number(lon).toFixed(2)}°`,
      estimatedBortle: 6
    };
  }
}

export async function searchCities(query) {
  if (!query || query.trim().length < 2) return [];
  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      query.trim()
    )}&count=5&language=en&format=json`;
    const response = await fetch(url);
    if (!response.ok) return [];
    const data = await response.json();
    return (data.results || []).map((r) => ({
      id: r.id,
      name: r.name,
      region: r.admin1 || '',
      country: r.country || '',
      label: [r.name, r.admin1, r.country].filter(Boolean).join(', '),
      lat: r.latitude,
      lon: r.longitude,
      population: r.population || 0,
      estimatedBortle:
        r.population > 2000000
          ? 8
          : r.population > 500000
            ? 7
            : r.population > 100000
              ? 6
              : r.population > 20000
                ? 5
                : 4
    }));
  } catch {
    return [];
  }
}

export function saveSkyContext(context) {
  try {
    localStorage.setItem(SKY_CONTEXT_KEY, JSON.stringify(context));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadSkyContext() {
  try {
    const raw = localStorage.getItem(SKY_CONTEXT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

