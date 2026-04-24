const NodeCache = require('node-cache');

const cache = new NodeCache({ stdTTL: 5 });

const BASE_LAT = 17.4065;
const BASE_LNG = 78.5506;

const VENUE_ZONES = [
  { id: 'gate_north', name: 'Gate North', type: 'gate', lat: BASE_LAT + 0.0012, lng: BASE_LNG + 0.0000 },
  { id: 'gate_south', name: 'Gate South', type: 'gate', lat: BASE_LAT - 0.0012, lng: BASE_LNG + 0.0000 },
  { id: 'gate_east', name: 'Gate East', type: 'gate', lat: BASE_LAT + 0.0000, lng: BASE_LNG + 0.0014 },
  { id: 'gate_west', name: 'Gate West', type: 'gate', lat: BASE_LAT + 0.0000, lng: BASE_LNG - 0.0014 },
  { id: 'gate_ne', name: 'Gate NE', type: 'gate', lat: BASE_LAT + 0.0009, lng: BASE_LNG + 0.0010 },
  { id: 'gate_sw', name: 'Gate SW', type: 'gate', lat: BASE_LAT - 0.0009, lng: BASE_LNG - 0.0010 },

  { id: 'stand_north', name: 'North Stand', type: 'seating', lat: BASE_LAT + 0.0009, lng: BASE_LNG + 0.0000 },
  { id: 'stand_south', name: 'South Stand', type: 'seating', lat: BASE_LAT - 0.0009, lng: BASE_LNG + 0.0000 },
  { id: 'stand_east', name: 'East Stand', type: 'seating', lat: BASE_LAT + 0.0000, lng: BASE_LNG + 0.0010 },
  { id: 'stand_west', name: 'West Stand', type: 'seating', lat: BASE_LAT + 0.0000, lng: BASE_LNG - 0.0010 },
  { id: 'stand_north_east', name: 'NE Upper Deck', type: 'seating', lat: BASE_LAT + 0.0006, lng: BASE_LNG + 0.0007 },
  { id: 'stand_north_west', name: 'NW Upper Deck', type: 'seating', lat: BASE_LAT + 0.0006, lng: BASE_LNG - 0.0007 },
  { id: 'stand_south_east', name: 'SE Lower Deck', type: 'seating', lat: BASE_LAT - 0.0006, lng: BASE_LNG + 0.0007 },
  { id: 'stand_south_west', name: 'SW Lower Deck', type: 'seating', lat: BASE_LAT - 0.0006, lng: BASE_LNG - 0.0007 },

  { id: 'food_north', name: 'Food Court North', type: 'food', lat: BASE_LAT + 0.0005, lng: BASE_LNG + 0.0003 },
  { id: 'food_south', name: 'Food Court South', type: 'food', lat: BASE_LAT - 0.0005, lng: BASE_LNG - 0.0003 },
  { id: 'food_east', name: 'Food Court East', type: 'food', lat: BASE_LAT + 0.0002, lng: BASE_LNG + 0.0006 },
  { id: 'food_west', name: 'Food Court West', type: 'food', lat: BASE_LAT - 0.0002, lng: BASE_LNG - 0.0006 },

  { id: 'wc_north_a', name: 'Restroom N-A', type: 'washroom', lat: BASE_LAT + 0.0007, lng: BASE_LNG + 0.0004 },
  { id: 'wc_north_b', name: 'Restroom N-B', type: 'washroom', lat: BASE_LAT + 0.0007, lng: BASE_LNG - 0.0004 },
  { id: 'wc_south_a', name: 'Restroom S-A', type: 'washroom', lat: BASE_LAT - 0.0007, lng: BASE_LNG + 0.0004 },
  { id: 'wc_south_b', name: 'Restroom S-B', type: 'washroom', lat: BASE_LAT - 0.0007, lng: BASE_LNG - 0.0004 },
  { id: 'wc_east', name: 'Restroom East', type: 'washroom', lat: BASE_LAT + 0.0002, lng: BASE_LNG + 0.0009 },
  { id: 'wc_west', name: 'Restroom West', type: 'washroom', lat: BASE_LAT - 0.0002, lng: BASE_LNG - 0.0009 },

  { id: 'parking_p1', name: 'Parking P1', type: 'parking', lat: BASE_LAT + 0.0025, lng: BASE_LNG - 0.0018 },
  { id: 'parking_p2', name: 'Parking P2', type: 'parking', lat: BASE_LAT - 0.0025, lng: BASE_LNG + 0.0018 },
  { id: 'parking_p3', name: 'Parking P3', type: 'parking', lat: BASE_LAT + 0.0020, lng: BASE_LNG + 0.0022 },
  { id: 'parking_p4', name: 'Parking P4', type: 'parking', lat: BASE_LAT - 0.0020, lng: BASE_LNG - 0.0022 },
];

function generateCrowdData() {
  const data = {};
  VENUE_ZONES.forEach(zone => {
    data[zone.id] = {
      density: Math.floor(Math.random() * 100),
    };
  });
  return data;
}

function getCrowdData() {
  let data = cache.get('crowd');
  if (!data) {
    data = generateCrowdData();
    cache.set('crowd', data);
  }
  return data;
}

function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) *
    Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) *
    Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function findBestRoute({ targetType = 'washroom', userLat, userLng }) {
  const crowdState = getCrowdData();

  userLat = userLat || BASE_LAT;
  userLng = userLng || BASE_LNG;

  const candidates = VENUE_ZONES.filter(z => z.type === targetType);

  const scored = candidates.map(zone => {
    const rawDistance = getDistance(userLat, userLng, zone.lat, zone.lng);
    const distMeters = rawDistance * 1000;

    const density = Number(crowdState[zone.id]?.density ?? 50);

    const friction = density + distMeters * 0.15;

    return {
      zone: {
        ...zone,
        density
      },
      density,
      distance: Math.round(distMeters),
      wait: Math.round(density * 0.5),
      friction: Math.round(friction)
    };
  });

  scored.sort((a, b) => a.friction - b.friction);

  const best = scored[0];
  const second = scored[1];

  return {
    recommended: best,
    options: scored,
    timeSavedMinutes: Math.min(
      12,
      Math.round(((second?.friction ?? best.friction) - best.friction) / 10)
    )
  };
}

module.exports = {
  findBestRoute,
  generateCrowdData,
  getCrowdData,
  VENUE_ZONES
};