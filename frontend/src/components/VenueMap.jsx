import { useEffect, useRef } from 'react';
import { useVenueStore } from '../store/venueStore';

let L = null;
const loadLeaflet = async () => {
  if (!L) L = (await import('leaflet')).default;
  return L;
};

const STADIUM_CENTER = [17.4065, 78.5506];

const TYPE_ICONS = {
  gate: '🚪', food: '🍔', washroom: '🚻', seating: '💺', parking: '🅿',
};

function densityToRadiusMeters(density) {
  return Math.round(20 + density * 0.25);
}

function densityToOpacity(density) {
  return Math.min(0.55, 0.15 + density * 0.004);
}

export default function VenueMap() {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const circlesRef = useRef({});
  const routeLayerRef = useRef([]);

  const { zones, activeRoute, setSelectedZone, getZoneColor, demoMode } =
    useVenueStore();

  function createZoneCircle(L, map, zone) {
    if (!zone?.lat || !zone?.lng) return;

    const color = getZoneColor(zone.density);
    const radius = densityToRadiusMeters(zone.density);
    const opacity = densityToOpacity(zone.density);

    const glow = L.circle([zone.lat, zone.lng], {
      radius: radius * 2,
      color,
      fillColor: color,
      fillOpacity: 0.05,
      weight: 0,
      interactive: false,
    }).addTo(map);

    const circle = L.circle([zone.lat, zone.lng], {
      radius,
      color,
      fillColor: color,
      fillOpacity: opacity,
      weight: zone.density > 80 ? 2 : 1,
      opacity: zone.density > 80 ? 0.9 : 0.5,
    });

    circle.bindTooltip(`
      <div style="background:#0d1117;border:1px solid rgba(255,255,255,0.1);
        border-radius:6px;padding:8px;color:#e2e8f0;font-family:DM Sans;
        font-size:12px;min-width:130px;">
        <div style="font-weight:600;">
          ${TYPE_ICONS[zone.type] || ''} ${zone.name}
        </div>
        <div style="color:${color};margin-top:3px;">${zone.density}% capacity</div>
        <div style="color:#64748b;font-size:10px;margin-top:2px;">
          ${zone.lat.toFixed(4)}, ${zone.lng.toFixed(4)}
        </div>
      </div>
    `, { permanent: false, sticky: true, opacity: 1, className: 'custom-tooltip' });

    circle.on('click', () => setSelectedZone(zone));
    circle.addTo(map);

    circlesRef.current[zone.id] = { circle, glow };
  }

  function updateZoneCircle(L, map, zone) {
    const existing = circlesRef.current[zone.id];
    if (existing) {
      existing.circle?.remove();
      existing.glow?.remove();
      delete circlesRef.current[zone.id];
    }
    createZoneCircle(L, map, zone);
  }

  useEffect(() => {
    let mounted = true;

    loadLeaflet().then((L) => {
      if (!mounted || mapInstanceRef.current) return;

      const map = L.map(mapRef.current, {
        center: STADIUM_CENTER,
        zoom: 17,
        zoomControl: true,
        attributionControl: true,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map);

      mapInstanceRef.current = map;

      map.whenReady(() => {
        zones.forEach(zone => createZoneCircle(L, map, zone));
      });
    });

    return () => {
      mounted = false;
      mapInstanceRef.current?.remove();
      mapInstanceRef.current = null;
      circlesRef.current = {};
    };
  }, []);

  useEffect(() => {
    if (!mapInstanceRef.current) return;
    loadLeaflet().then((L) => {
      zones.forEach(zone =>
        updateZoneCircle(L, mapInstanceRef.current, zone)
      );
    });
  }, [zones]);

  useEffect(() => {
    if (!mapInstanceRef.current) return;

    loadLeaflet().then((L) => {
      routeLayerRef.current.forEach(l => l.remove());
      routeLayerRef.current = [];

      const dest = activeRoute?.recommended?.zone;
      if (!dest?.lat || !dest?.lng) return;

      const latDiff = Math.abs(dest.lat - STADIUM_CENTER[0]);
      const lngDiff = Math.abs(dest.lng - STADIUM_CENTER[1]);
      if (latDiff > 0.01 || lngDiff > 0.01) {
        console.warn('Route destination appears outside stadium bounds:', dest);
        return;
      }

      const line = 