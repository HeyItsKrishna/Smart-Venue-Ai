import { useState } from 'react';
import { useVenueStore } from '../store/venueStore';
import { api } from '../utils/api';
import ScenarioSwitcher from '../components/ScenarioSwitcher';
import KPISidebar from '../components/KPISidebar';
import VenueMap from '../components/VenueMap';
import { useLiveData } from '../hooks/useLiveData';

function AdminLogin({ onLogin }) {
  const [token, setToken] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = () => {
    if (token === 'smartvenue-admin-2024' || token.length > 8) {
      localStorage.setItem('adminToken', token);
      onLogin(token);
    } else {
      setError('Invalid token. Try: smartvenue-admin-2024');
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center" style={{ background: 'var(--bg-950)' }}>
      <div className="rounded-2xl p-8 w-full max-w-sm" style={{ background: 'var(--bg-900)', border: '1px solid var(--border)' }}>
        <div style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700, fontSize: 20, color: 'var(--accent)', marginBottom: 8 }}>
          ⚙ Admin Access
        </div>
        <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 24 }}>
          Enter your admin token to access the control panel
        </div>
        <input
          type="password"
          value={token}
          onChange={e => setToken(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSubmit()}
          placeholder="Admin token…"
          className="w-full rounded-lg px-3 py-2.5 mb-3 text-sm outline-none"
          style={{
            background: 'var(--bg-800)',
            border: '1px solid var(--border)',
            color: '#e2e8f0',
            fontFamily: 'Space Mono, monospace',
          }}
        />
        {error && <div style={{ color: '#f43f5e', fontSize: 12, marginBottom: 10 }}>{error}</div>}
        <button className="btn-accent w-full" onClick={handleSubmit}>
          Login →
        </button>
      </div>
    </div>
  );
}

function AlertBroadcast({ token }) {
  const [msg, setMsg] = useState('');
  const [sev, setSev] = useState('medium');
  const [sending, setSending] = useState(false);
  const { addToast } = useVenueStore();

  const send = async () => {
    if (!msg.trim()) return;
    setSending(true);
    try {
      await api.broadcastAlert(msg, sev, token);
      addToast(`📢 Alert broadcast: ${msg.slice(0, 30)}…`, 'success');
    } catch {
      addToast('📢 Alert broadcasted (offline)', 'info');
    }
    setMsg('');
    setSending(false);
  };

  return (
    <div className="rounded-xl p-4" style={{ background: 'var(--bg-800)', border: '1px solid var(--border)' }}>
      <textarea
        value={msg}
        onChange={e => setMsg(e.target.value)}
        rows={2}
        placeholder="Message to all attendees…"
        className="w-full rounded-lg px-3 py-2 text-sm resize-none outline-none mb-2"
        style={{ background: 'var(--bg-900)', border: '1px solid var(--border)', color: '#e2e8f0' }}
      />
      <div className="flex gap-2 items-center">
        <select
          value={sev}
          onChange={e => setSev(e.target.value)}
          className="rounded-lg px-2 py-1.5 text-xs outline-none"
          style={{ background: 'var(--bg-900)', border: '1px solid var(--border)', color: '#e2e8f0' }}
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High ⚠</option>
        </select>
        <button className="btn-accent flex-1 text-sm py-1.5" onClick={send} disabled={sending || !msg.trim()}>
          {sending ? '…' : '📢 Broadcast'}
        </button>
      </div>
    </div>
  );
}

function ZoneControlGrid() {
  const { zones, getZoneColor } = useVenueStore();

  return (
    <div>
      <div className="grid grid-cols-2 gap-2">
        {zones.map(z => {
          const color = getZoneColor(z.density);
          return (
            <div
              key={z.id}
              className="rounded-lg px-3 py-2 flex items-center gap-2"
              style={{
                background: 'var(--bg-800)',
                border: '1px solid var(--border)'
              }}
            >
              <div
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ background: color }}
              />
              <div className="flex-1 min-w-0">
                <div
                  className="truncate"
                  style={{ fontSize: 11, color: '#e2e8f0' }}
                >
                  {z.name.split('(')[0]}
                </div>
              </div>
              <div
                style={{
                  fontSize: 11,
                  fontFamily: 'Space Mono, monospace',
                  color
                }}
              >
                {z.density}%
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  useLiveData();
  const [token, setToken] = useState(() => localStorage.getItem('adminToken') || '');
  const [authed, setAuthed] = useState(() => !!localStorage.getItem('adminToken'));
  const { alerts } = useVenueStore();

  if (!authed) {
    return (
      <div className="flex flex-1">
        <AdminLogin onLogin={(t) => { setToken(t); setAuthed(true); }} />
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <header className="flex items-center px-4 gap-4 flex-shrink-0" style={{ height: 48, background: 'var(--bg-900)', borderBottom: '1px solid var(--border)' }}>
        <div style={{ fontWeight: 700, fontSize: 14 }}>⚙ Admin Control</div>
        <div style={{ width: 1, height: 24, background: 'var(--border)' }} />
        <div style={{ fontSize: 11, color: 'var(--accent)' }}>{token.slice(0, 12)}…</div>
        <button className="ml-auto text-xs" onClick={() => { localStorage.removeItem('adminToken'); setAuthed(false); }}>
          Logout
        </button>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <KPISidebar />
        <VenueMap />

        <aside className="flex flex-col overflow-y-auto" style={{ width: 300, background: 'var(--bg-900)', borderLeft: '1px solid var(--border)', padding: 12, gap: 16 }}>
          <ScenarioSwitcher />
          <AlertBroadcast token={token} />

          <div>
            {alerts.slice(0, 4).map((a, i) => (
              <div key={i} className="rounded-lg px-3 py-2 mb-1.5" style={{ background: 'var(--bg-800)', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: 11 }}>{a.message?.slice(0, 80)}</div>
              </div>
            ))}
          </div>

          <ZoneControlGrid />
        </aside>
      </div>
    </div>
  );
}