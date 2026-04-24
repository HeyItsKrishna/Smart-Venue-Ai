import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useVenueStore } from '../store/venueStore';

const STEPS = [
  {
    id: 1,
    title: 'Welcome to Smart Venue AI',
    icon: '⚡',
    scenario: null,
    action: null,
    description:
      'Smart Venue AI uses the Antigravity Engine to eliminate friction at large events — routing people to least-congested zones in real time.',
    bullets: [
      'Live crowd heatmap across all zones',
      'AI-powered friction-minimizing routing',
      'Queue prediction & wait times',
      'Auto alerts + admin broadcast',
    ],
    cta: 'Begin Demo →',
  },
  {
    id: 2,
    title: 'Normal Event Load',
    icon: '🟢',
    scenario: 'normal',
    action: 'setScenario',
    description:
      'This is baseline event density. Gates are busy but manageable. Food courts have short queues. Most zones are green or yellow.',
    bullets: [
      'Avg crowd density: ~40%',
      'Gate wait times: 1–3 min',
      'Food courts: <2 min wait',
      'Antigravity: Light duty',
    ],
    cta: 'Next: Rush Hour →',
  },
  {
    id: 3,
    title: 'Rush Hour / Halftime',
    icon: '🔴',
    scenario: 'rush',
    action: 'setScenario',
    description:
      'Halftime hits and 40,000 people move simultaneously. Food courts surge to 90%+ capacity. Washrooms overflow. This is where Antigravity earns its name.',
    bullets: [
      'Food courts: 85–95% density',
      'Restrooms: 90%+ capacity',
      'Gate congestion building',
      'Antigravity reroutes 2,400+ users',
    ],
    cta: 'Next: Find Best Route →',
  },
  {
    id: 4,
    title: 'Antigravity Routing in Action',
    icon: '🛣',
    scenario: 'rush',
    action: 'goRoute',
    description:
      'A user asks for the best food stall. The Antigravity Engine scores all 4 food courts by friction (density × 0.5 + queue × 0.3 + distance × 0.2) and returns the lowest-friction path.',
    bullets: [
      'Food Court NW: 91% — AVOID',
      'Food Court NE: 35% — ✅ RECOMMENDED',
      'Time saved: 8 minutes',
      'Route drawn on live heatmap',
    ],
    cta: 'Next: Emergency Mode →',
  },
  {
    id: 5,
    title: 'Emergency Protocol',
    icon: '🚨',
    scenario: 'emergency',
    action: 'setScenario',
    description:
      'Critical overcrowding detected. Gate A: 98%, North Stand: 96%, Restroom A: 99%. Antigravity fires instant alerts and reroutes all active users.',
    bullets: [
      '3 critical zones flagged instantly',
      'Auto-alerts broadcast to all users',
      'Emergency routing activated',
      'Admin notified with zone breakdown',
    ],
    cta: 'Next: KPI Results →',
  },
  {
    id: 6,
    title: 'Antigravity Impact',
    icon: '📊',
    scenario: null,
    action: null,
    description:
      'In this demo session, the Antigravity Engine delivered measurable impact. Friction was eliminated. Time was saved. People moved better.',
    showStats: true,
    cta: 'Back to Live Dashboard →',
    ctaPath: '/',
  },
];

function StepCard({ step, isCurrent, onActivate }) {
  return (
    <div
      className="rounded-xl p-4 cursor-pointer transition-all"
      onClick={onActivate}
      style={{
        background: isCurrent ? 'var(--accent-dim)' : 'var(--bg-800)',
        border: `1px solid ${isCurrent ? 'var(--accent)' : 'var(--border)'}`,
        boxShadow: isCurrent ? '0 0 20px rgba(45,212,191,0.15)' : 'none',
        transform: isCurrent ? 'scale(1.01)' : 'scale(1)',
      }}
    >
      <div className="flex items-center gap-3 mb-2">
        <span style={{ fontSize: 22 }}>{step.icon}</span>
        <div>
          <div style={{ fontSize: 10, fontFamily: 'Space Mono, monospace', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Step {step.id}
          </div>
          <div style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700, fontSize: 14, color: isCurrent ? 'var(--accent)' : '#e2e8f0' }}>
            {step.title}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DemoPlaybook() {
  const [currentStep, setCurrentStep] = useState(0);
  const navigate = useNavigate();
  const { setScenario, sessionStats, addToast, toggleDemoMode, demoMode } = useVenueStore();

  const step = STEPS[currentStep];

  function activateStep(idx) {
    const s = STEPS[idx];
    setCurrentStep(idx);
    if (s.action === 'setScenario' && s.scenario) {
      setScenario(s.scenario);
    }
    if (s.action === 'goRoute') {
      setScenario('rush');
    }
  }

  function handleCTA() {
    if (step.ctaPath) {
      navigate(step.ctaPath);
      return;
    }
    if (step.action === 'setScenario' && step.scenario) {
      setScenario(step.scenario);
    }
    if (currentStep < STEPS.length - 1) {
      activateStep(currentStep + 1);
    }
  }

  const timeSavedMins = Math.round(sessionStats.totalTimeSaved / 60);

  return (
    <div
      className="flex flex-col flex-1 overflow-hidden"
      style={{ background: 'var(--bg-950)' }}
    >
      {/* Header */}
      <header
        className="flex items-center px-6 gap-4 flex-shrink-0"
        style={{ height: 56, background: 'var(--bg-900)', borderBottom: '1px solid var(--border)' }}
      >
        <div style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700, fontSize: 16, color: 'var(--accent)' }}>
          🎬 Demo Playbook
        </div>
        <div style={{ flex: 1 }} />
        <button
          className="btn-accent text-sm px-4 py-1.5"
          onClick={() => { toggleDemoMode(); navigate('/'); }}
        >
          {demoMode ? 'Exit Demo Mode' : '▶ Start Live Demo'}
        </button>
      </header>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">
        {/* Step List */}
        <aside
          className="flex flex-col overflow-y-auto p-4 gap-2"
          style={{ width: 280, background: 'var(--bg-900)', borderRight: '1px solid var(--border)', flexShrink: 0 }}
        >
          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'Space Mono, monospace', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
            Playbook Steps
          </div>
          {STEPS.map((s, i) => (
            <StepCard
              key={s.id}
              step={s}
              isCurrent={i === currentStep}
              onActivate={() => activateStep(i)}
            />
          ))}
        </aside>

        {/* Step Detail */}
        <main
          className="flex-1 overflow-y-auto p-8 flex flex-col"
          style={{ maxWidth: 720 }}
        >
          {/* Step header */}
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-2">
              <span style={{ fontSize: 40 }}>{step.icon}</span>
              <div>
                <div style={{ fontSize: 11, fontFamily: 'Space Mono, monospace', color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  Step {step.id} / {STEPS.length}
                </div>
                <h1 style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700, fontSize: 28, color: '#e2e8f0', margin: 0 }}>
                  {step.title}
                </h1>
              </div>
            </div>

            {/* Progress bar */}
            <div className="rounded-full overflow-hidden mt-3" style={{ height: 3, background: 'var(--bg-700)' }}>
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{ width: `${((currentStep + 1) / STEPS.length) * 100}%`, background: 'var(--accent)' }}
              />
            </div>
          </div>

          {/* Description */}
          <p style={{ fontSize: 15, color: '#94a3b8', lineHeight: 1.7, marginBottom: 24 }}>
            {step.description}
          </p>

          {/* Bullets */}
          {step.bullets && (
            <div
              className="rounded-xl p-4 mb-6"
              style={{ background: 'var(--bg-800)', border: '1px solid var(--border)' }}
            >
              <div className="flex flex-col gap-2">
                {step.bullets.map((b, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="w-1.5 h-1.5 rounded-full mt-2 flex-shrink-0" style={{ background: 'var(--accent)' }} />
                    <span style={{ fontSize: 13, color: '#cbd5e1' }}>{b}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Stats panel on last step */}
          {step.showStats && (
            <div className="grid grid-cols-2 gap-3 mb-6">
              {[
                { label: 'Time Saved', value: `${timeSavedMins} min`, icon: '⚡', color: 'var(--accent)' },
                { label: 'Routes Optimized', value: sessionStats.routesOptimized, icon: '🛣', color: '#22c55e' },
                { label: 'Alerts Delivered', value: sessionStats.alertsDelivered, icon: '🔔', color: '#fbbf24' },
                { label: 'Congestion Avoided', value: sessionStats.congestionsAvoided, icon: '✓', color: '#22c55e' },
              ].map(stat => (
                <div
                  key={stat.label}
                  className="rounded-xl p-4"
                  style={{
                    background: 'var(--bg-800)',
                    border: `1px solid var(--border)`,
                  }}
                >
                  <div style={{ fontSize: 24, marginBottom: 4 }}>{stat.icon}</div>
                  <div style={{ fontFamily: 'Space Mono, monospace', fontSize: 28, fontWeight: 700, color: stat.color }}>{stat.value}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{stat.label}</div>
                </div>
              ))}
            </div>
          )}

          {/* CTA */}
          <div className="mt-auto pt-4">
            <button
              className="btn-accent px-8 py-3 text-base"
              onClick={handleCTA}
            >
              {step.cta}
            </button>
          </div>
        </main>

        {/* Right info panel */}
        <aside
          className="flex flex-col p-4 overflow-y-auto"
          style={{ width: 240, background: 'var(--bg-900)', borderLeft: '1px solid var(--border)', flexShrink: 0 }}
        >
          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'Space Mono, monospace', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>
            Antigravity Formula
          </div>
          <div
            className="rounded-xl p-3 mb-4"
            style={{ background: 'var(--bg-800)', border: '1px solid var(--border)', fontFamily: 'Space Mono, monospace', fontSize: 11, lineHeight: 1.8, color: '#94a3b8' }}
          >
            <div style={{ color: 'var(--accent)', fontWeight: 700, marginBottom: 6 }}>Friction Score</div>
            <div>density × 0.5</div>
            <div>+ queue × 0.3</div>
            <div>+ distance × 0.2</div>
            <div style={{ marginTop: 8, color: 'var(--accent)' }}>Best Route</div>
            <div>= argmin(score)</div>
            <div style={{ marginTop: 8, color: '#fbbf24' }}>Time Saved</div>
            <div>= Baseline − Optimal</div>
          </div>

          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'Space Mono, monospace', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>
            Live Session
          </div>
          <div
            className="rounded-xl p-3"
            style={{ background: 'linear-gradient(135deg, rgba(45,212,191,0.1), transparent)', border: '1px solid rgba(45,212,191,0.2)' }}
          >
            <div style={{ fontSize: 28, fontFamily: 'Space Mono, monospace', fontWeight: 700, color: 'var(--accent)' }}>
              {timeSavedMins}
            </div>
            <div style={{ fontSize: 12, color: 'rgba(45,212,191,0.7)' }}>minutes saved</div>
          </div>
        </aside>
      </div>
    </div>
  );
}
