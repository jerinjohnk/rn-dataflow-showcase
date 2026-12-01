import { useEffect, useState } from 'react';

const useNow = (intervalMs = 1000, active = true) => {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs, active]);
  return now;
};

export { useNow };
