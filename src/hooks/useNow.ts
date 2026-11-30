import { useEffect, useState } from 'react';

const MINUTE_MS = 60_000;

/** The current time, updated while the screen is open so that ended things drop off. */
export function useNow(intervalMs = MINUTE_MS) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), intervalMs);

    return () => clearInterval(timer);
  }, [intervalMs]);

  return now;
}
