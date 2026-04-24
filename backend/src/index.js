require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const crowdRoutes = require('./routes/crowd');
const routeRoutes = require('./routes/routes');
const alertRoutes = require('./routes/alerts');
const queueRoutes = require('./routes/queues');
const adminRoutes = require('./routes/admin');
const antigravityRoutes = require('./routes/antigravity');
const venueRoutes = require('./routes/venue');

const { initFirestore } = require('./services/firestore');

const app = express();
const PORT = process.env.PORT || 8080;

app.set('trust proxy', 1);

const sseClients = new Set();
app.locals.sseClients = sseClients;

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'X-Admin-Token']
}));
app.use(express.json());

const limiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 300,
  message: { error: 'Too many requests' }
});
app.use('/api/', limiter);

app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'Smart Venue AI – Antigravity Engine v2',
    timestamp: new Date().toISOString(),
    version: '2.0.0',
    antigravity: 'ACTIVE'
  });
});

app.use('/api/crowd', crowdRoutes);
app.use('/api/routes', routeRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/queues', queueRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/antigravity', antigravityRoutes);
app.use('/api/venue', venueRoutes);

app.get('/api/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.flushHeaders();

  const { getCrowdData } = require('./services/antigravityEngine');

  const client = { res };
  sseClients.add(client);

  const sendUpdate = () => {
    try {
      const data = getCrowdData();
      res.write(`data: ${JSON.stringify(data)}\n\n`);
    } catch (e) {}
  };

  sendUpdate();
  const interval = setInterval(sendUpdate, 4000);

  req.on('close', () => {
    clearInterval(interval);
    sseClients.delete(client);
  });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error', message: err.message });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

async function bootstrap() {
  try {
    await initFirestore();
    console.log('Firestore initialized');
  } catch (err) {
    console.warn('Using in-memory store:', err.message);
  }
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});

bootstrap();