const express = require('express');
const router = express.Router();
const { findBestRoute, VENUE_ZONES } = require('../services/antigravityEngine');

/**
 * POST /api/routes/find
 * Body: { destinationType: 'food'|'washroom'|'seating'|'gate'|'parking', fromZone?, lat?, lng? }
 */
router.post('/find', (req, res) => {
  const { destinationType, fromZone, lat, lng } = req.body;

  const validTypes = ['food', 'washroom', 'seating', 'gate', 'parking'];
  if (!destinationType || !validTypes.includes(destinationType)) {
    return res.status(400).json({
      error: 'Invalid destinationType',
      validTypes,
    });
  }

  const result = findBestRoute(
    fromZone || 'gate_a',
    destinationType,
    parseFloat(lat) || 17.4396,
    parseFloat(lng) || 78.3849
  );

  res.json(result);
});

/**
 * GET /api/routes/options/:destinationType
 * Get all zone options for a destination type, sorted by friction
 */
router.get('/options/:destinationType', (req, res) => {
  const { destinationType } = req.params;
  const { lat, lng } = req.query;

  const result = findBestRoute(
    'gate_a',
    destinationType,
    parseFloat(lat) || 17.4396,
    parseFloat(lng) || 78.3849
  );

  res.json(result);
});

module.exports = router;
