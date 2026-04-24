const express = require('express');
const router = express.Router();
const { getAlerts, addManualAlert } = require('../services/antigravityEngine');
const { adminAuth } = require('../middleware/auth');

// GET /api/alerts
router.get('/', (req, res) => {
  const alerts = getAlerts();
  res.json({ alerts, count: alerts.length });
});

// GET /api/alerts/active
router.get('/active', (req, res) => {
  const alerts = getAlerts().filter(a => Date.now() - a.timestamp < 300000); // Last 5 min
  res.json({ alerts, count: alerts.length });
});

// POST /api/alerts (admin only)
router.post('/', adminAuth, (req, res) => {
  const { type, severity, zoneId, zoneName, message } = req.body;

  if (!message || !type) {
    return res.status(400).json({ error: 'type and message are required' });
  }

  addManualAlert({
    type: type || 'info',
    severity: severity || 'medium',
    zoneId: zoneId || 'global',
    zoneName: zoneName || 'All Zones',
    message,
  });

  res.json({ success: true, message: 'Alert published' });
});

module.exports = router;
