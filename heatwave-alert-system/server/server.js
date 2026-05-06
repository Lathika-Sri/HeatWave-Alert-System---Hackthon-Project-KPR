const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const rateLimit = require('express-rate-limit');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ──────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// Rate limiter (100 req / 15 min per IP)
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100 });
app.use('/api/', limiter);

// ── Routes ──────────────────────────────────────────────────────────────────
app.use('/api', require('./routes/riskRoutes'));
app.use('/api', require('./routes/weatherRoutes'));
app.use('/api', require('./routes/smsRoutes'));
app.use('/api', require('./routes/aiRoutes'));

// Health check
app.get('/', (req, res) => {
  res.json({
    message: '🌡 HeatGuard API v2.0 running',
    features: ['risk-engine', 'weather-api', 'sms-alerts', 'gps-detection', 'ai-prediction'],
  });
});

// ── MongoDB ─────────────────────────────────────────────────────────────────
if (process.env.MONGO_URI) {
  mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
      console.log('✅ MongoDB connected');
      // Start background cron jobs after DB is ready
      require('./services/cronService');
    })
    .catch(err => console.log('⚠ MongoDB error:', err.message));
} else {
  console.log('⚠ No MONGO_URI set — running without DB');
}

app.listen(PORT, () => {
  console.log(`🚀 HeatGuard API running at http://localhost:${PORT}`);
});
