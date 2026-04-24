import { useEffect, useRef, useState } from 'react';
import { useVenueStore } from '../store/venueStore';

function AnimatedNumber({ value, duration = 800 }) {
  const [display, setDisplay] = useState(value);
  const prevRef = useRef(value);

  useEffect(() => {
    const start = prevRef.current;
    const end = value;
    if (start === end) return;

    const startTime = performance.now();
    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(start + (end - start) * eased));
      if (progress < 1) requestAnimationFrame(step);
      else prevRef.current = end;
    };
    requestAnimationFrame(step);
  }, [value, duration]);

  return <span>{display.toLocaleString()}</span>;
}

function KPICard({ label, value, unit, sub, accent, icon }) {
  return (
    <div
      className="rounded-xl p-3 transition-all"
      style={{ background: 'var(--bg-800)', border: '1px solid var(--border)' }}
    >
      <div className="flex items-center justify-between mb-1">
        <span style={{ color: 'var(--text-muted)', fontSize: 11, fontFamily: 'Space Mono, monospace', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          {label}
        </span>
        <span style={{ fontSize: 14 }}>{icon}</span>
      </div>
      <div className="flex items-end gap-1">
        <span
          className="kpi-value"
          style={{ fontSize: 26, fontWeight: 700, lineHeight: 1, color: accent || 'var(--accent)' }}
        >
          <AnimatedNumber value={Math.round(value)} />
        </span>
        {unit && (
          <span style={{ color: 'var(--text-muted)', fontSize: 11, marginBottom: 3, fontFamily: 'Space Mono, monospace' }}>
            {unit}
          </span>
        )}
      </div>
      {sub && (
        <div style={{ color: 'var(--text-muted)', fontSize: 11, marginTop: 3 }}>{sub}</div>
      )}
    </div>
  );
}

function ZoneDensityBar({ zone, getColor }) {
  return (
    <div className="flex items-center gap-2 py-1">
      <div
        className="rounded-sm flex-shrink-0"
        style={{ width: 3, height: 24, background: getColor(zone.density) }}
      />
      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-center">
          <span className="truncate" style={{ fontSize: 11, color: '#94a3b8' }}>{zone.name.split('(')[0].trim()}</span>
          <span style={{ fontSize: 11, fontFamily: 'Space Mono, monospace', color: getColor(zone.density) }}>
            {zone.density}%
          </span>
        </div>
        <div className="rounded-full mt-1 overflow-hidden" style={{ height: 3, background: 'var(--bg-700)' }}>
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{ width: `${zone.density}%`, background: getColor(zone.density) }}
          />
        </div>
      </div>
    </div>
  );
}

export default function KPISidebar() {
  const { zones, sessionStats, scenario, getZoneColor } = useVenueStore();

  const avgDensity = zones.length > 0
    ? Math.round(zones.reduce((s, z) => s + z.density, 0) / zones.length)
    : 0;

  const criticalZones = zones.filter(z => z.density > 80);
  const topZones = [...zones].sort((a, b) => b.density - a.density).slice(0, 6);

  const scenarioColors = {
    normal:    { bg: '#0d2818', border: '#22c55e', text: '#22c55e', label: 'Normal' },
    rush:      { bg: '#2d1f0a', border: '#fbbf24', text: '#fbbf24', label: 'Rush Hour' },
    emergency: { bg: '#2d0a14', border: '#f43f5e', text: '#f43f5e', label: 'Emergency' },
  };
  const sc = scenarioColors[scenario];

  const timeSavedMins = Math.round(sessionStats.totalTimeSaved / 60);

  return (
    <aside
      className="flex flex-col overflow-y-auto"
      style={{
        width: 220,
        minWidth: 220,
        background: 'var(--bg-900)',
        borderRight: '1px solid var(--border)',
        flexShrink: 0,
        padding: '12px 10px',
        gap: 0,
      }}
    >
      {/* Header */}
      <div className="mb-3">
        <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'Space Mono, monospace', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          Smart Venue AI
        </div>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#e2e8f0', fontFamily: 'Space Grotesk, sans-serif' }}>
          Antigravity Engine
        </div>
      </div>

      {/* Scenario badge */}
      <div
        className="rounded-lg px-3 py-2 mb-3 flex items-center gap-2"
        style={{ background: sc.bg, border: `1px solid ${sc.border}` }}
      >
        <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: sc.text }} />
        <span style={{ fontSize: 11, fontFamily: 'Space Mono, monospace', color: sc.text, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          {sc.label}
        </span>
      </div>

      {/* Hero: Time Saved */}
      <div
        className="rounded-xl p-3 mb-3"
        style={{
          background: 'linear-gradient(135deg, rgba(45,212,191,0.12), rgba(45,212,191,0.04))',
          border: '1px solid rgba(45,212,191,0.3)',
          boxShadow: '0 0 20px rgba(45,212,191,0.1)',
        }}
      >
        <div style={{ fontSize: 10, color: 'var(--accent)', fontFamily: 'Space Mono, monospace', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>
          ⚡ Time Saved
        </div>
        <div style={{ fontSize: 32, fontWeight: 700, fontFamily: 'Space Mono, monospace', color: 'var(--accent)', lineHeight: 1 }}>
          <AnimatedNumber value={timeSavedMins} />
          <span style={{ fontSize: 14, marginLeft: 4, color: 'rgba(45,212,191,0.6)' }}>min</span>
        </div>
        <div style={{ fontSize: 11, color: 'rgba(45,212,191,0.6)', marginTop: 3 }}>
          across {sessionStats.routesOptimized} routes today
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 gap-2 mb-3">
        <KPICard
          label="Avg Density"
          value={avgDensity}
          unit="%"
          icon="👥"
          accent={avgDensity > 70 ? '#f43f5e' : avgDensity > 50 ? '#fbbf24' : '#22c55e'}
        />
        <KPICard
          label="Critical"
          value={criticalZones.length}
          unit="zones"
          icon="⚠"
          accent={criticalZones.length > 3 ? '#f43f5e' : '#fbbf24'}
        />
        <KPICard
          label="Routes"
          value={sessionStats.routesOptimized}
          icon="🛣"
          accent="var(--accent)"
        />
        <KPICard
          label="Avoided"
          value={sessionStats.congestionsAvoided}
          icon="✓"
          accent="#22c55e"
        />
      </div>

      {/* Zone density list */}
      <div className="mb-2">
        <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'Space Mono, monospace', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
          Live Zones
        </div>
        <div className="flex flex-col gap-0.5">
          {topZones.map(z => (
            <ZoneDensityBar key={z.id} zone={z} getColor={getZoneColor} />
          ))}
        </div>
      </div>
    </aside>
  );
}
