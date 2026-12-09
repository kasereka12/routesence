import { useEffect, useState } from 'react';

/** Small hook: state saved in the browser (localStorage). */
export function useStored(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage full or blocked */
    }
  }, [key, value]);
  return [value, setValue];
}

export const KEYS = {
  trips: 'routesense-trips',
  reports: 'routesense-reports',
  confirmed: 'routesense-confirmed',
  survey: 'routesense-survey',
};
