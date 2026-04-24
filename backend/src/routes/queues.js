const express = require('express');
const router = express.Router();
const { getCrowdData, getQueueEstimate, VENUE_ZONES } = require('../services/antigravityEngine');

// GET /api/queues – All queue wait times
router.get('/', (req, res) => {
  const data = getCrowdData();
  const queues = data.zones
    .filter(z => ['gate', 'food', 'washroom', 'parking'].includes(z.type))
    .map(z => ({
      zoneId: z.id,
      zoneName: z.name,
      type: z.type,
      waitSeconds: z.queueWait,
      waitMinutes: Math.ceil(z.queueWait / 60),
      density: z.density,
      status: z.queueWait < 60 ? 'fast' : z.queueWait < 300 ? 'moderate' : 'slow',
    }));

  // Group by type
  const grouped = {};
  queues.forEach(q => {
    if (!grouped[q.type]) grouped[q.type] = [];
    grouped[q.type].push(q);
  });

  res.json({ queues, grouped, timestamp: Date.now() });
});

// GET /api/queues/:type – Queues for specific type
router.get('/:type', (req, res) => {
  const { type } = req.params;
  const data = getCrowdData();
  const queues = data.zones
    .filter(z => z.type === type)
    .map(z => ({
      zoneId: z.id,
      zoneName: z.name,
      waitSeconds: z.queueWait,
      waitMinutes: Math.ceil(z.queueWait / 60),
      density: z.density,
      status: z.queueWait < 60 ? 'fast' : z.queueWait < 300 ? 'moderate' : 'slow',
    }))
    .sort((a, b) => a.waitSeconds - b.waitSeconds);

  res.json({ type, queues, bestOption: queues[0] || null });
});

module.exports = router;
