import { useEffect, useRef } from 'react';
import { useVenueStore } from '../store/venueStore';
import { createSSEConnection } from '../utils/api';

export function useLiveData() {
  const { setZones, setApiOnline, addToast } = useVenueStore();
  const cleanupRef = useRef(null);

  useEffect(() => {
    cleanupRef.current = createSSEConnection(
      (data) => {
        setZones(data.zones || []);
        setApiOnline(true);
      },
      () => {
        setApiOnline(false);
        addToast('⚠️ Live data offline — using simulation', 'warn');
        startLocalSim();
      }
    );

    return () => cleanupRef.current?.();
  }, []);
}

function startLocalSim() {
  const { zones, setZones } = useVenueStore.getState();
  const interval = setInterval(() => {
    const updated = zones.map(z => ({
      ...z,
      density: Math.max(5, Math.min(100, z.density + (Math.random() - 0.5) * 8)),
    }));
    setZones(updated);
  }, 5000);
  return () => clearInterval(interval);
}