'use client';

import { useEffect, useState } from 'react';

export const formatCountdown = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export function useCountdown<T>(restartOn: T, seconds: (value: T) => number | undefined, initial = 0): number {
  const [left, setLeft] = useState(initial);
  const [seen, setSeen] = useState(restartOn);

  // React's "adjust state when a prop changes" pattern (no extra effect).
  if (restartOn !== seen) {
    setSeen(restartOn);
    const next = seconds(restartOn);
    if (next) {
      setLeft(next);
    }
  }

  useEffect(() => {
    if (left <= 0) {
      return;
    }
    const t = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);

  return left;
}
