import { useEffect } from 'react';
import { useLiveData } from '../hooks/useLiveData';
import VenueMap from '../components/VenueMap';
import KPISidebar from '../components/KPISidebar';
import ContextPanel from '../components/ContextPanel';
import ScenarioSwitcher from '../components/ScenarioSwitcher';
import { useVenueStore } from '../store/venueStore';

export default function AttendeeDashboard() {
  useLiveData();

  const { demoMode, scenario, setScenario } = useVenueStore();

  // Demo mode: force food route and pin time saved on top
  useEffect(() => {
    if (demoMode) {
      // Auto-select normal scenario for cleaner demo start
      // setScenario('normal');  // optional
    }
  }, [demoMode]);

  return (
    <div
      className="flex flex-col"
      style={{ flex: 1, overflow: 'hidden', minHeight: 0 }}
    >
      {/* Top bar */}
      <header
        className="flex items-center px-4 gap-4 flex-shrink-0"
        style={{
          height: 48,
          background: 'var(--bg-900)',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <div style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700, fontSize: 14, color: 'var(--accent)' }}>
          ⚡ Smart Venue AI
        </div>
        <div
          style={{ width: 1, height: 24, background: 'var(--border)' }}
        />
        <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'Space Mono, monospace' }}>
          Attendee View
        </div>

        <div className="ml-auto">
          <ScenarioSwitcher compact />
        </div>
      </header>

      {/* Main 3-panel body (IconNav is rendered by App layout) */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: KPI Sidebar */}
        <KPISidebar />

        {/* Center: Map */}
        <VenueMap />

        {/* Right: Context Panel */}
        <ContextPanel />
      </div>
    </div>
  );
}
