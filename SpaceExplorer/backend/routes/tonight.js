const express = require('express');
const mongoose = require('mongoose');
const DailyCache = require('../models/DailyCache');

const router = express.Router();

let memoryNewsCache = null;
const NEWS_TTL_MS = 30 * 60 * 1000; // 30 minutes

function getTodayDateString() {
  return new Date().toISOString().slice(0, 10);
}

function isDbReady() {
  return mongoose.connection.readyState === 1;
}

function getFallbackNews() {
  const nowIso = new Date().toISOString();
  return [
    {
      id: 'fallback-news-1',
      title: 'Deep-Space Observatories Track Active Solar Cycle Maximum',
      summary:
        'Solar monitoring satellites continue recording heightened aurora activity and coronal mass ejections visible at unusually low latitudes.',
      url: 'https://science.nasa.gov/sun/',
      imageUrl:
        'https://images.unsplash.com/photo-1532693322450-2cb5c511067d?auto=format&fit=crop&w=900&q=80',
      newsSite: 'NASA Science',
      publishedAt: nowIso
    },
    {
      id: 'fallback-news-2',
      title: 'James Webb Space Telescope Maps Distant Exoplanet Atmospheres',
      summary:
        'Infrared spectroscopy continues revealing water vapor, carbon dioxide, and atmospheric dynamics on worlds orbiting nearby stars.',
      url: 'https://science.nasa.gov/mission/webb/',
      imageUrl:
        'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=900&q=80',
      newsSite: 'JWST Updates',
      publishedAt: nowIso
    },
    {
      id: 'fallback-news-3',
      title: 'International Lunar Exploration Campaigns Advance Orbital Planning',
      summary:
        'Agencies and commercial partners prepare upcoming robotic landers and communications relays around the lunar south pole.',
      url: 'https://www.nasa.gov/humans-in-space/artemis/',
      imageUrl:
        'https://images.unsplash.com/photo-1522030299830-16b8d3d049fe?auto=format&fit=crop&w=900&q=80',
      newsSite: 'Lunar Operations',
      publishedAt: nowIso
    }
  ];
}

// ── GET /api/tonight/news ──────────────────────────────────────
router.get('/news', async (req, res) => {
  const now = Date.now();

  if (memoryNewsCache && now - memoryNewsCache.cachedAt < NEWS_TTL_MS) {
    return res.json(memoryNewsCache.data);
  }

  if (isDbReady()) {
    try {
      const cached = await DailyCache.findOne({ key: 'space_news' }).lean();
      if (cached?.payload && now - new Date(cached.updatedAt).getTime() < NEWS_TTL_MS) {
        memoryNewsCache = {
          cachedAt: new Date(cached.updatedAt).getTime(),
          data: cached.payload
        };
        return res.json(cached.payload);
      }
    } catch (err) {
      console.warn('Space news cache lookup skipped:', err.message);
    }
  }

  try {
    const response = await fetch('https://api.spaceflightnewsapi.net/v4/articles/?limit=5');
    if (!response.ok) {
      throw new Error(`Spaceflight News API responded with status ${response.status}`);
    }

    const raw = await response.json();
    const articles = (raw.results || []).map((item) => ({
      id: String(item.id),
      title: item.title || 'Space Mission Update',
      summary: item.summary || '',
      url: item.url || '#',
      imageUrl: item.image_url || '',
      newsSite: item.news_site || 'Spaceflight News',
      publishedAt: item.published_at || new Date().toISOString()
    }));

    const data = {
      updatedAt: new Date().toISOString(),
      articles: articles.length > 0 ? articles : getFallbackNews()
    };

    memoryNewsCache = { cachedAt: now, data };

    if (isDbReady()) {
      await DailyCache.findOneAndUpdate(
        { key: 'space_news' },
        { key: 'space_news', date: getTodayDateString(), payload: data, updatedAt: new Date() },
        { upsert: true }
      ).catch((err) => console.warn('Space news cache write skipped:', err.message));
    }

    return res.json(data);
  } catch (err) {
    console.warn('Spaceflight News API failed, serving fallback:', err.message);
    return res.json({
      updatedAt: new Date().toISOString(),
      articles: getFallbackNews(),
      isFallback: true
    });
  }
});

module.exports = router;
