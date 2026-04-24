import { useState } from 'react';
import { useVenueStore } from '../store/venueStore';
import { api } from '../utils/api';

const DEST_TYPES = [
  { type: 'food',     label: 'Food',      icon: '🍔' },
  { type: 'washroom', label: 'Restroom',  icon: '🚻' },
  { type: 'seating',  label: 'My Seat',   icon: '💺' },
  { type: 'gate',     label: 'Exit',      icon: '🚪' },
  { type: 'parking',  label: 'Parking',   icon: '🅿' },
];

function RouteResult({ route }) {
  if (!route) return null;
  const { recommended, timeSavedMinutes, timeSavedSeconds, insight, allOptions } = route;
  if (!recommended) return null;
  const { zone, density, queueWait, distance, frictionScore } = recommended;

  const waitMins = Math.floor(queueWait / 60);
  const waitSecs = queueWait % 60;
  const waitStr = waitMins > 0 ? `${waitMins}m ${waitSecs}s` : `${waitSecs}s`;

  return (
    <div className="animate-fade-up">
      {/* Hero result */}
      <div
        className="rounded-xl p-3 mb-3"
        style={{
          background: 'linear-gradient(135deg, rgba(45,212,191,0.1), rgba(45,212,191,0.03))',
          border: '1px solid rgba(45,212,191,0.35)',
        }}
      >
        <div style={{ fontSize: 10, color: 'var(--accent)', fontFamily: 'Space Mono, monospace', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>
          ⚡ Best Route Found
        </div>
        <div style={{ fontWeight: 700, fontSize: 15, color: '#e2e8f0', marginBottom: 4 }}>
          {zone.name}
        </div>
        <div className="grid grid-cols-3 gap-2 mb-3">
          <StatPill label="Wait" value={waitStr} />
          <StatPill label="Distance" value={`~${distance}m`} />
          <StatPill label="Friction" value={`${Math.round(frictionScore)}`} />
        </div>
        {timeSavedMinutes > 0 && (
          <div
            className="rounded-lg px-3 py-2 flex items-center gap-2"
            style={{ background: 'rgba(45,212,191,0.15)', border: '1px solid rgba(45,212,191,0.25)' }}
          >
            <span style={{ fontSize: 18 }}>⚡</span>
            <span style={{ color: 'var(--accent)', fontSize: 13, fontWeight: 600 }}>
              Saving you {timeSavedMinutes} min {timeSavedSeconds % 60}s
            </span>
          </div>
        )}
        {insight && (
          <div style={{ color: '#94a3b8', fontSize: 11, marginTop: 6 }}>{insight}</div>
        )}
      </div>

      {/* All options */}
      {allOptions?.length > 1 && (
        <div>
          <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'Space Mono, monospace', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>
            All Options
          </div>
          <div className="flex flex-col gap-1.5">
            {allOptions.slice(0, 4).map((opt, i) => (
              <div
                key={opt.zone.id}
                className="flex items-center gap-2 rounded-lg px-3 py-2"
                style={{
                  background: i === 0 ? 'rgba(45,212,191,0.08)' : 'var(--bg-800)',
                  border: `1px solid ${i === 0 ? 'rgba(45,212,191,0.2)' : 'var(--border)'}`,
                }}
              >
                <span style={{ fontSize: 11, color: i === 0 ? 'var(--accent)' : 'var(--text-muted)', fontFamily: 'Space Mono', minWidth: 16 }}>
                  {i === 0 ? '★' : `${i + 1}`}
                </span>
                <span style={{ flex: 1, fontSize: 12, color: i === 0 ? '#e2e8f0' : '#94a3b8' }}>
                  {opt.zone.name}
                </span>
                <span style={{ fontSize: 11, fontFamily: 'Space Mono', color: opt.density > 75 ? '#f43f5e' : opt.density > 50 ? '#fbbf24' : '#22c55e' }}>
                  {opt.density}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatPill({ label, value }) {
  return (
    <div className="rounded-lg px-2 py-1.5 text-center" style={{ background: 'var(--bg-800)' }}>
      <div style={{ fontSize: 9, color: 'var(--text-muted)', fontFamily: 'Space Mono, monospace', textTransform: 'uppercase' }}>{label}</div>
      <div style={{ fontSize: 12, fontFamily: 'Space Mono, monospace', color: '#e2e8f0', fontWeight: 600 }}>{value}</div>
    </div>
  );
}

function AlertsList() {
  const { alerts, zones, getZoneColor } = useVenueStore();

  if (!alerts || alerts.length === 0) {
    return (
      <div
        className="rounded-lg px-3 py-4 text-center"
        style={{ background: 'var(--bg-800)', border: '1px solid var(--border)' }}
      >
        <div style={{ fontSize: 20, marginBottom: 4 }}>✅</div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>No active alerts</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {alerts.slice(0, 5).map((alert, i) => {
        const isCritical = alert.severity === 'high' || alert.type === 'overcrowding';
        return (
          <div
            key={alert.id || i}
            className="rounded-lg px-3 py-2"
            style={{
              background: isCritical ? 'rgba(244,63,94,0.08)' : 'rgba(251,191,36,0.06)',
              border: `1px solid ${isCritical ? 'rgba(244,63,94,0.25)' : 'rgba(251,191,36,0.2)'}`,
            }}
          >
            <div style={{ fontSize: 12, color: '#e2e8f0', lineHeight: 1.4 }}>{alert.message}</div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 3, fontFamily: 'Space Mono, monospace' }}>
              {new Date(alert.timestamp).toLocaleTimeString()}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function QueueList() {
  const { zones, getZoneColor, getQueueWait } = useVenueStore();
  const foodZones = zones.filter(z => z.type === 'food' || z.type === 'washroom' || z.type === 'gate');

  return (
    <div className="flex flex-col gap-1.5">
      {foodZones.map(z => {
        const wait = getQueueWait(z);
        const mins = Math.floor(wait / 60);
        const secs = wait % 60;
        const waitStr = mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
        const color = getZoneColor(z.density);

        return (
          <div
            key={z.id}
            className="flex items-center gap-2 rounded-lg px-3 py-2"
            style={{ background: 'var(--bg-800)', border: '1px solid var(--border)' }}
          >
            <div className="w-1.5 h-8 rounded-full flex-shrink-0" style={{ background: color }} />
            <div className="flex-1 min-w-0">
              <div style={{ fontSize: 12, color: '#e2e8f0', fontWeight: 500 }}>{z.name}</div>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 1 }}>{z.density}% full</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 12, fontFamily: 'Space Mono, monospace', color, fontWeight: 700 }}>{waitStr}</div>
              <div style={{ fontSize: 9, color: 'var(--text-muted)' }}>wait</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

const TABS = ['Route', 'Alerts', 'Queues'];

export default function ContextPanel() {
  const [tab, setTab] = useState('Route');
  const [destType, setDestType] = useState('food');
  const [loading, setLoading] = useState(false);
 const { setActiveRoute, activeRoute, addToast, demoMode, sessionStats } = useVenueStore();

  async function handleFindRoute() {
    setLoading(true);
    try {
      const result = await api.findRoute(destType, 17.4396, 78.3849);
      setActiveRoute(result);
      if (result.timeSavedMinutes > 0) {
        addToast(`⚡ Route found! Saving ${result.timeSavedMinutes} min`, 'success');
        
      } else {
        addToast(`📍 Best available ${destType} found`, 'info');
      }
    } catch {
      // Fallback: find locally
      const { zones } = useVenueStore.getState();
      const candidates = zones.filter(z => z.type === destType);
      if (candidates.length > 0) {
        const best = [...candidates].sort((a, b) => a.density - b.density)[0];
        const worst = [...candidates].sort((a, b) => b.density - a.density)[0];
        const timeSaved = Math.max(0, Math.round((worst.density - best.density) * 1.2));
        setActiveRoute({
          recommended: {
            zone: best,
            density: best.density,
            queueWait: Math.round(best.density * 0.9),
            distance: 180,
            frictionScore: best.density * 0.7,
          },
          allOptions: candidates.map(z => ({ zone: z, density: z.density })),
          timeSavedMinutes: Math.round(timeSaved / 60),
          timeSavedSeconds: timeSaved,
          insight: `✅ Avoided ${worst.name} (${worst.density}% crowded)`,
        });
        addToast(`📍 Route found (offline mode)`, 'info');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <aside
      className="flex flex-col overflow-y-auto"
      style={{
        width: 280,
        minWidth: 280,
        background: 'var(--bg-900)',
        borderLeft: '1px solid var(--border)',
        flexShrink: 0,
        padding: '12px',
      }}
    >
      {/* Tab bar */}
      <div
        className="flex rounded-lg p-1 mb-3 gap-1"
        style={{ background: 'var(--bg-800)', border: '1px solid var(--border)' }}
      >
        {TABS.map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className="flex-1 py-1.5 rounded-md text-xs font-medium transition-all"
            style={{
              fontFamily: 'Space Grotesk, sans-serif',
              background: tab === t ? 'var(--accent)' : 'transparent',
              color: tab === t ? 'var(--bg-950)' : 'var(--text-muted)',
              fontWeight: tab === t ? 700 : 400,
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Route tab */}
      {tab === 'Route' && (
        <div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8, fontFamily: 'Space Mono, monospace', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Find Route To
          </div>
          <div className="grid grid-cols-5 gap-1 mb-3">
            {DEST_TYPES.map(d => (
              <button
                key={d.type}
                onClick={() => setDestType(d.type)}
                className={`flex flex-col items-center gap-1 rounded-lg py-2 px-1 transition-all ${demoMode && d.type === 'food' ? 'demo-highlight' : ''}`}
                style={{
                  background: destType === d.type ? 'var(--accent-dim)' : 'var(--bg-800)',
                  border: destType === d.type ? '1px solid var(--accent)' : '1px solid var(--border)',
                  cursor: 'pointer',
                }}
              >
                <span style={{ fontSize: 18 }}>{d.icon}</span>
                <span style={{ fontSize: 9, color: destType === d.type ? 'var(--accent)' : 'var(--text-muted)', fontFamily: 'Space Mono', textTransform: 'uppercase' }}>
                  {d.label}
                </span>
              </button>
            ))}
          </div>

          <button
            className="btn-accent w-full mb-4 flex items-center justify-center gap-2"
            onClick={handleFindRoute}
            disabled={loading}
            style={{ opacity: loading ? 0.7 : 1 }}
          >
            {loading ? (
              <>
                <span className="animate-spin text-sm">⟳</span> Finding…
              </>
            ) : (
              <>⚡ Find Best Route</>
            )}
          </button>

          <RouteResult route={activeRoute} />
        </div>
      )}

      {/* Alerts tab */}
      {tab === 'Alerts' && (
        <div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8, fontFamily: 'Space Mono, monospace', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Active Alerts
          </div>
          <AlertsList />
        </div>
      )}

      {/* Queues tab */}
      {tab === 'Queues' && (
        <div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8, fontFamily: 'Space Mono, monospace', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Queue Wait Times
          </div>
          <QueueList />
        </div>
      )}
    </aside>
  );
}
