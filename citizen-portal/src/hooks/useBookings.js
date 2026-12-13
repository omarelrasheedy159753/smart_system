import { useCallback, useEffect, useState } from 'react';
import { getBookings } from '../api/bookingsApi';

export function useBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);
  const refresh = useCallback(() => setVersion((value) => value + 1), []);
  useEffect(() => {
    let cancelled = false;
    let inFlight = false;
    async function load() {
      if (inFlight) return;
      inFlight = true;
      try {
        const data = await getBookings();
        if (!cancelled) { setBookings(data); setError(''); }
      } catch (err) { if (!cancelled) setError(err.message); }
      finally { inFlight = false; if (!cancelled) setLoading(false); }
    }
    load();
    const timer = setInterval(load, 30000);
    window.addEventListener('focus', load);
    return () => { cancelled = true; clearInterval(timer); window.removeEventListener('focus', load); };
  }, [version]);
  return { bookings, loading, error, refresh };
}
