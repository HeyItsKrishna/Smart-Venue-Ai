const express = require('express');
const router = express.Router();
const { getCrowdData, getSessionStats, addManualAlert } = require('../services/antigravityEngine');
const { triggerScenario } = require('../services/mockDataGenerator');
const { adminAuth } = require('../middleware/auth');

// All admin routes require token
router.use(adminAuth);

// GET /api/admin/dashboard
router.get('/dashboard', (req, res) => {
  const data = getCrowdData();
  const stats = getSessionStats();

  const congestionSummary = {
    critical: data.zones.filter(z => z.density > 85).length,
    high: data.zones.filter(z => z.density > 70 && z.density <= 85).length,
    medium: data.zones.filter(z => z.density > 45 && z.density <= 70).length,
    low: data.zones.filter(z => z.density <= 45).length,
  };

  res.json({
    totalZones: data.zones.length,
    congestionSummary,
    activeAlerts: data.alerts.length,
    sessionStats: stats,
    topCongested: data.zones.sort((a, b) => b.density - a.density).slice(0, 5),
    timestamp: Date.now(),
  });
});

// POST /api/admin/scenario – Trigger demo scenarios
router.post('/scenario', (req, res) => {
  const { scenario } = req.body;
  const valid = ['overcrowding', 'normal', 'emergency'];
  if (!valid.includes(scenario)) {
    return res.status(400).json({ error: `Valid scenarios: ${valid.join(', ')}` });
  }
  triggerScenario(scenario);
  res.json({ success: true, scenario, message: `Scenario "${scenario}" triggered` });
});

// POST /api/admin/alert
router.post('/alert', (req, res) => {
  const { type, severity, zoneId, zoneName, message } = req.body;
  if (!message) return res.status(400).json({ error: 'message required' });
  addManualAlert({ type: type || 'info', severity: severity || 'medium', zoneId, zoneName, message });
  res.json({ success: true });
});

module.exports = router;
