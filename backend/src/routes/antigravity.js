const express = require('express');
const router = express.Router();
const { getSessionStats, getCrowdData, predictCongestion } = require('../services/antigravityEngine');

// GET /api/antigravity/insights – Antigravity engine summary
router.get('/insights', (req, res) => {
  const stats = getSessionStats();
  const data = getCrowdData();

  const congestionZones = data.zones.filter(z => z.density > 75);
  const clearZones = data.zones.filter(z => z.density < 35);

  const insights = [];

  if (stats.totalTimeSaved > 0) {
    insights.push({
      type: 'time_saved',
      icon: '⚡',
      title: 'Time Saved Today',
      value: `${Math.round(stats.totalTimeSaved / 60)} minutes`,
      detail: `Across ${stats.routesOptimized} optimized routes`,
    });
  }

  if (stats.congestionsAvoided > 0) {
    insights.push({
      type: 'congestion_avoided',
      icon: '✅',
      title: 'Congestion Points Avoided',
      value: `${stats.congestionsAvoided}`,
      detail: 'Redirected to less crowded zones',
    });
  }

  if (congestionZones.length > 0) {
    insights.push({
      type: 'active_congestion',
      icon: '⚠️',
      title: 'Active Congestion Zones',
      value: `${congestionZones.length} zones`,
      detail: congestionZones.map(z => z.name).slice(0, 3).join(', '),
    });
  }

  if (clearZones.length > 0) {
    insights.push({
      type: 'clear_zones',
      icon: '🟢',
      title: 'Clear Zones Available',
      value: `${clearZones.length} zones`,
      detail: clearZones.map(z => z.name).slice(0, 3).join(', '),
    });
  }

  // Predictions
  const predictions = data.zones
    .map(z => predictCongestion(z.id))
    .filter(p => p && p.willBeCongested && p.currentDensity < 75);

  if (predictions.length > 0) {
    insights.push({
      type: 'prediction',
      icon: '🔮',
      title: 'Congestion Predicted (10 min)',
      value: `${predictions.length} zones`,
      detail: 'Antigravity proactively rerouting',
    });
  }

  res.json({
    insights,
    stats,
    antigravityStatus: 'ACTIVE',
    frictionReductionScore: Math.round(
      (stats.routesOptimized / Math.max(1, stats.routesOptimized + congestionZones.length)) * 100
    ),
    timestamp: Date.now(),
  });
});

module.exports = router;
