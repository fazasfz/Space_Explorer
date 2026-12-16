require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();

// Configure CORS for split Vercel + Render deployment and local dev
const allowedOrigins = (process.env.FRONTEND_URL || '')
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      const normalizedOrigin = origin ? origin.replace(/\/+$/, '') : '';
      if (
        !normalizedOrigin ||
        allowedOrigins.length === 0 ||
        allowedOrigins.includes(normalizedOrigin) ||
        /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(normalizedOrigin)
      ) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    }
  })
);
app.use(express.json({ limit: '1mb' }));

// Connect MongoDB
connectDB();

// API Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'SpaceExplorer 2.0 API' });
});
app.use('/api/observations', require('./routes/observation'));
app.use('/api/tonight', require('./routes/tonight'));
app.use('/api/guide', require('./routes/guide'));

// Root status route
app.get('/', (req, res) =>
  res.send('🌌 SpaceExplorer 2.0 Core Network Server Array Active.')
);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`🛰️ Production Core server tracking cleanly on port ${PORT}`)
);
