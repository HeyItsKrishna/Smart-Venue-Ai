const express = require('express');
const router = express.Router();

const { VENUE_ZONES } = require('../services/antigravityEngine');
const { getOrGenerateCrowdData } = require('../services/mockDataGenerator');

router.get('/', (req, res) => {
  const scenario = req.query.scenario || 'normal';

  const crowdData = getOrGenerateCrowdData(scenario);

  const zones = VENUE_ZONES.map(zone => ({
    id: zone.id,
    name: zone.name,
    type: zone.type,
    lat: zone.lat,
    lng: zone.lng,
    density: crowdData[zone.id]?.density ?? 50
  }));

  res.json({
    venue: {
      id: 'hyderabad_stadium',
      name: 'Rajiv Gandhi International Cricket Stadium',
      city: 'Hyderabad',
      country: 'India',
      lat: 17.4065,
      lng: 78.5506,
      capacity: 55000
    },
    zones
  });
});

module.exports = router;