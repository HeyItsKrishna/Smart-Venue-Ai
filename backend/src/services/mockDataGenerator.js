const NodeCache = require('node-cache');

// ── Import your zones from the engine ────────────────────────────────────────
const { VENUE_ZONES } = require('./antigravityEngine');

const cache = new NodeCache({ stdTTL: 5 });

// ── Scenario definitions ──────────────────────────────────────────────────────
// Each scenario has per-TYPE density profiles: { base, variance }
// base    = center of the density range (0–100)
// variance = how much random noise to add (±)

const SCENARIO_PROFILES = {
  normal: {
    gate:     { base: 35, variance: 10 },
    seating:  { base: 55, variance: 12 },
    food:     { base: 45, variance: 15 },
    washroom: { base: 30, variance: 12 },
    parking:  { base: 40, variance: 10 },
  },

  arrival: {
    gate:     { base: 85, variance: 8  },  // gates flooded
    seating:  { base: 30, variance: 10 },  // people still walking in
    food:     { base: 50, variance: 12 },  // some early food buyers
    washroom: { base: 25, variance: 8  },  // low washroom use
    parking:  { base: 80, variance: 10 },  // parking filling up fast
  },

  halftime: {
    gate:     { base: 20, variance: 8  },  // gates nearly empty
    seating:  { base: 15, variance: 8  },  // stands emptied out
    food:     { base: 90, variance: 6  },  // food courts slammed
    washroom: { base: 85, variance: 8  },  // washrooms at capacity
    parking:  { base: 55, variance: 8  },  // parking stable
  },

  rush_hour: {
    gate:     { base: 75, variance: 10 },
    seating:  { base: 70, variance: 10 },
    food:     { base: 80, variance: 8  },
    washroom: { base: 70, variance: 10 },
    parking:  { base: 85, variance: 8  },
  },

  emergency: {
    gate:     { base: 95, variance: 4  },  // everyone heading to exits
    seating:  { base: 10, variance: 8  },  // stands evacuating
    food:     { base: 15, variance: 8  },
    washroom: { base: 10, variance: 5  },
    parking:  { base: 90, variance: 5  },  // parking chaos
  },
};

// ── Per-zone position modifiers ───────────────────────────────────────────────
// Some zones are naturally busier than others within the same type.
// Key pattern: south/east tend to be main entrances → higher base load.
// This adds subtle realism without hardcoding IDs.

function getPositionModifier(zoneId) {
  if (zoneId.includes('south') || zoneId.includes('east'))  return +8;
  if (zoneId.includes('north') || zoneId.includes('west'))  return -5;
  if (zoneId.includes('_a') || zoneId.includes('p1'))       return +5;
  if (zoneId.includes('_b') || zoneId.includes('p2'))       return -3;
  return 0;
}

// ── Utility helpers ───────────────────────────────────────────────────────────

function clamp(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, value));
}

function noisyValue(base, variance) {
  const noise = (Math.random() - 0.5) * 2 * variance;
  return clamp(Math.round(base + noise));
}

function getTrend(previous, current) {
  const delta = current - previous;
  if (delta > 5)  return 'rising';
  if (delta < -5) return 'falling';
  return 'stable';
}

// ── Previous state for trend tracking ────────────────────────────────────────
let previousState = {};

// ── Core generator ────────────────────────────────────────────────────────────

function generateMockUpdate(scenario = 'normal') {
  const profile = SCENARIO_PROFILES[scenario] || SCENARIO_PROFILES.normal;
  const updates = {};

  VENUE_ZONES.forEach(zone => {
    const { id: zoneId, type } = zone;

    // 1. Get the type-based profile (always resolves — no more undefined)
    const typeProfile = profile[type] || { base: 50, variance: 15 };

    // 2. Apply position modifier for subtle spatial realism
    const modifier = getPositionModifier(zoneId);
    const adjustedBase = clamp(typeProfile.base + modifier);

    // 3. Generate density with noise
    const newDensity = noisyValue(adjustedBase, typeProfile.variance);

    // 4. Calculate trend from previous tick
    const prevDensity = previousState[zoneId]?.density ?? 50;

    updates[zoneId] = {
      zoneId,
      density:     newDensity,
      trend:       getTrend(prevDensity, newDensity),
      scenario,
      lastUpdated: Date.now(),
    };
  });

  // Persist state for next tick's trend calculation
  previousState = { ...updates };

  return updates;
}

// ── Crowd summary ─────────────────────────────────────────────────────────────

function getCrowdSummary(crowdState) {
  const zones    = Object.values(crowdState);
  const total    = zones.length;
  const avgDensity   = Math.round(zones.reduce((s, z) => s + z.density, 0) / total);
  const criticalZones = zones.filter(z => z.density > 75).length;

  return { avgDensity, criticalZones, total };
}

// ── Cache-backed public API ───────────────────────────────────────────────────

function getOrGenerateCrowdData(scenario = 'normal') {
  const cacheKey = `crowd_${scenario}`;
  let data = cache.get(cacheKey);

  if (!data) {
    data = generateMockUpdate(scenario);
    cache.set(cacheKey, data);
  }

  return data;
}

module.exports = {
  generateMockUpdate,
  getOrGenerateCrowdData,
  getCrowdSummary,
  SCENARIO_PROFILES,
};