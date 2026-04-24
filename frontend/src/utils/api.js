const BASE = "https://smart-venue-backend-908687537611.asia-south1.run.app/api";
async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res.json();
}

export const api = {
  getCrowdZones: () => request('/crowd/zones'),
  getAlerts: () => request('/alerts/active'),
  getInsights: () => request('/antigravity/insights'),
  getSessionStats: () => request('/antigravity/stats'),

  findRoute: (destinationType, lat, lng) =>
    request('/routes/find', {
      method: 'POST',
      body: JSON.stringify({ destinationType, lat, lng }),
    }),

  triggerScenario: (scenario, token) =>
    request('/admin/scenario', {
      method: 'POST',
      headers: { 'X-Admin-Token': token },
      body: JSON.stringify({ scenario }),
    }),

  broadcastAlert: (message, severity, token) =>
    request('/admin/alert', {
      method: 'POST',
      headers: { 'X-Admin-Token': token },
      body: JSON.stringify({ message, severity }),
    }),

  getDashboard: (token) =>
    request('/admin/dashboard', {
      headers: { 'X-Admin-Token': token },
    }),
};

export function createSSEConnection(onData, onError) {
  const url = `${BASE}/stream`;
  let es;
  let retries = 0;

  function connect() {
    es = new EventSource(url);

    es.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data);
        onData(data);
        retries = 0;
      } catch {}
    };

    es.onerror = () => {
      es.close();
      if (retries < 5) {
        retries++;
        setTimeout(connect, 2000 * retries);
      } else {
        onError?.();
      }
    };
  }

  connect();
  return () => es?.close();
}
