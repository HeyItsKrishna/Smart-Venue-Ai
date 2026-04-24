const express = require('express');
const router = express.Router();
const { getCrowdData, VENUE_ZONES, getCongestionLevel } = require('../services/antigravityEngine');

// GET /api/crowd – Full crowd state
router.get('/', (req, res) => {
  const data = getCrowdData();
  res.json(data);
});

// GET /api/crowd/zones – Just zone density summary
router.get('/zones', (req, res) => {
  const data = getCrowdData();
  const summary = data.zones.map(z => ({
    id: z.id,
    name: z.name,
    type: z.type,
    lat: z.lat,
    lng: z.lng,
    density: z.density,
    congestion: z.congestion,
    queueWait: z.queueWait,
  }));
  res.json({ zones: summary, timestamp: Date.now() });
});

// GET /api/crowd/heatmap – Heatmap data points
router.get('/heatmap', (req, res) => {
  const data = getCrowdData();
  const heatmapPoints = data.zones.map(z => ({
    lat: z.lat,
    lng: z.lng,
    intensity: z.density / 100,
    zoneId: z.id,
    zoneName: z.name,
    density: z.density,
    color: getCongestionLevel(z.density).color,
  }));
  res.json({ points: heatmapPoints, timestamp: Date.now() });
});

// GET /api/crowd/zone/:zoneId – Single zone detail
router.get('/zone/:zoneId', (req, res) => {
  const data = getCrowdData();
  const zone = data.zones.find(z => z.id === req.params.zoneId);
  if (!zone) return res.status(404).json({ error: 'Zone not found' });
  res.json(zone);
});

module.exports = router;
