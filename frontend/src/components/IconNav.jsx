import { useNavigate, useLocation } from 'react-router-dom';
import { useVenueStore } from '../store/venueStore';

const NAV_ITEMS = [
  { path: '/',       icon: '⚡', label: 'Attendee', title: 'Attendee View' },
  { path: '/admin',  icon: '⚙', label: 'Admin',    title: 'Admin Control' },
  { path: '/demo',   icon: '🎬', label: 'Demo',     title: 'Demo Playbook' },
];

export default function IconNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const { apiOnline, demoMode, toggleDemoMode } = useVenueStore();

  return (
    <nav
      className="flex flex-col items-center py-4 gap-1 relative z-10"
      style={{
        width: 56,
        minWidth: 56,
        background: 'var(--bg-900)',
        borderRight: '1px solid var(--border)',
        flexShrink: 0,
      }}
    >
      {/* Logo */}
      <div
        className="flex items-center justify-center mb-4 rounded-lg"
        style={{
          width: 38, height: 38,
          background: 'var(--accent-dim)',
          border: '1px solid var(--accent)',
          color: 'var(--accent)',
          fontSize: 18,
        }}
      >
        ⚡
      </div>

      {NAV_ITEMS.map(item => {
        const active = location.pathname === item.path;
        return (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            title={item.title}
            className="flex flex-col items-center justify-center gap-1 rounded-lg transition-all w-10 h-10"
            style={{
              background: active ? 'var(--accent-dim)' : 'transparent',
              border: active ? '1px solid var(--border)' : '1px solid transparent',
              color: active ? 'var(--accent)' : 'var(--text-muted)',
              fontSize: 18,
            }}
          >
            <span>{item.icon}</span>
          </button>
        );
      })}

      {/* Spacer */}
      <div className="flex-1" />

      {/* Demo mode toggle */}
      <button
        onClick={toggleDemoMode}
        title={demoMode ? 'Exit Demo Mode' : 'Enter Demo Mode'}
        className="flex items-center justify-center rounded-lg w-10 h-10 transition-all"
        style={{
          background: demoMode ? 'rgba(45,212,191,0.2)' : 'transparent',
          border: demoMode ? '1px solid var(--accent)' : '1px solid transparent',
          color: demoMode ? 'var(--accent)' : 'var(--text-muted)',
          fontSize: 14,
        }}
      >
        🎯
      </button>

      {/* API status dot */}
      <div
        className="w-2 h-2 rounded-full mt-2 mb-1"
        title={apiOnline ? 'API Connected' : 'Offline / Simulated'}
        style={{ background: apiOnline ? '#22c55e' : '#64748b' }}
      />
    </nav>
  );
}
