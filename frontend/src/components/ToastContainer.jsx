import { useVenueStore } from '../store/venueStore';

const COLORS = {
  info:    { bg: '#1a2640', border: '#2dd4bf', icon: 'ℹ' },
  success: { bg: '#0d2818', border: '#22c55e', icon: '✓' },
  warn:    { bg: '#2d1f0a', border: '#fbbf24', icon: '⚠' },
  danger:  { bg: '#2d0a14', border: '#f43f5e', icon: '🚨' },
};

export default function ToastContainer() {
  const { toasts, dismissToast } = useVenueStore();

  return (
    <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none">
      {toasts.map((t) => {
        const c = COLORS[t.type] || COLORS.info;
        return (
          <div
            key={t.id}
            className="toast-enter pointer-events-auto flex items-start gap-3 rounded-xl px-4 py-3 max-w-sm shadow-2xl cursor-pointer"
            style={{ background: c.bg, border: `1px solid ${c.border}`, minWidth: 260 }}
            onClick={() => dismissToast(t.id)}
          >
            <span style={{ color: c.border, fontSize: 16, marginTop: 1, flexShrink: 0 }}>{c.icon}</span>
            <span className="text-sm font-medium" style={{ color: '#e2e8f0', fontFamily: 'DM Sans, sans-serif' }}>
              {t.message}
            </span>
          </div>
        );
      })}
    </div>
  );
}
