import { create } from 'zustand';

const API = import.meta.env.VITE_API_URL;

export const useVenueStore = create((set, get) => ({
  zones: [],
  alerts: [],
  sessionStats: {
    totalTimeSaved: 0,
    routesOptimized: 0,
    alertsDelivered: 0,
    congestionsAvoided: 0,
  },
  scenario: 'normal',
  activeRoute: null,
  selectedZone: null,
  demoMode: false,
  toasts: [],
  isLoading: false,
  apiOnline: false,
  lastUpdated: null,

  getZoneById: (id) => get().zones.find(z => z.id === id),

  getZoneColor: (density) => {
    if (density < 30) return '#22c55e';
    if (density < 55) return '#f59e0b';
    if (density < 75) return '#f97316';
    return '#ef4444';
  },

  getZoneLevel: (density) => {
    if (density < 30) return 'low';
    if (density < 55) return 'medium';
    if (density < 75) return 'high';
    return 'critical';
  },

  getQueueWait: (zone) => {
    const base = { gate: 1.2, food: 0.9, washroom: 0.6, seating: 0.3, parking: 1.5 };
    return Math.round(zone.density * (base[zone.type] || 0.5));
  },

  fetchZones: async () => {
    try {
      const res = await fetch(`${API}/api/venue`);
      const data = await res.json();
      set({ zones: data.zones, apiOnline: true, lastUpdated: Date.now() });
    } catch (e) {
      set({ apiOnline: false });
    }
  },

  fetchRoute: async (targetType) => {
    try {
      const res = await fetch(`${API}/api/routes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetType }),
      });
      const data = await res.json();
      set({ activeRoute: data });
    } catch (e) {}
  },

  setSelectedZone: (zone) => set({ selectedZone: zone }),

  addToast: (message, type = 'info') => {
    const id = Date.now();
    set(s => ({ toasts: [{ id, message, type }, ...s.toasts].slice(0, 5) }));
    setTimeout(() => {
      set(s => ({ toasts: s.toasts.filter(t => t.id !== id) }));
    }, 4000);
  },
}));