import { useVenueStore } from '../store/venueStore';

const SCENARIOS = [
  {
    id: 'normal',
    label: 'Normal',
    icon: '🟢',
    description: 'Typical event load',
    bg: '#0d2818',
    border: '#22c55e',
    text: '#22c55e',
  },
  {
    id: 'rush',
    label: 'Rush Hour',
    icon: '🔴',
    description: 'Halftime / peak crowd',
    bg: '#2d1f0a',
    border: '#fbbf24',
    text: '#fbbf24',
  },
  {
    id: 'emergency',
    label: 'Emergency',
    icon: '🚨',
    description: 'Critical overcrowding',
    bg: '#2d0a14',
    border: '#f43f5e',
    text: '#f43f5e',
  },
];

export default function ScenarioSwitcher({ compact = false }) {
  const { scenario, setScenario } = useVenueStore();

  if (compact) {
    return (
      <div className="flex gap-1">
        {SCENARIOS.map(s => (
          <button
            key={s.id}
            onClick={() => setScenario(s.id)}
            className="rounded-lg px-2 py-1 text-xs font-mono font-bold transition-all"
            style={{
              background: scenario === s.id ? s.bg : 'var(--bg-800)',
              border: `1px solid ${scenario === s.id ? s.border : 'var(--border)'}`,
              color: scenario === s.id ? s.text : 'var(--text-muted)',
              fontSize: 10,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
            }}
          >
            {s.icon} {s.label}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'Space Mono, monospace', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
        Venue Scenario
      </div>
      {SCENARIOS.map(s => {
        const active = scenario === s.id;
        return (
          <button
            key={s.id}
            onClick={() => setScenario(s.id)}
            className="w-full rounded-xl px-4 py-3 text-left transition-all"
            style={{
              background: active ? s.bg : 'var(--bg-800)',
              border: `1px solid ${active ? s.border : 'var(--border)'}`,
              boxShadow: active ? `0 0 16px ${s.border}33` : 'none',
              transform: active ? 'scale(1.01)' : 'scale(1)',
              cursor: 'pointer',
            }}
          >
            <div className="flex items-center gap-2 mb-1">
              <span style={{ fontSize: 16 }}>{s.icon}</span>
              <span style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700, fontSize: 13, color: active ? s.text : '#e2e8f0' }}>
                {s.label}
              </span>
              {active && (
                <span style={{ marginLeft: 'auto', fontSize: 9, fontFamily: 'Space Mono', color: s.text, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  ACTIVE
                </span>
              )}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.description}</div>
          </button>
        );
      })}
    </div>
  );
}
