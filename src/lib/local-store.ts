'use client';

import { useSyncExternalStore } from 'react';

// Small localStorage store for UI preferences and sample-only state (pins, read marks, recent searches).
// `fallback` must be a stable (module-level) value: it is also the server snapshot.
const listeners = new Set<() => void>();
const cache = new Map<string, { raw: string | null; value: unknown }>();

function read<T>(key: string, fallback: T): T {
  const raw = localStorage.getItem(key);
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.value as T;
  let value = fallback;
  try {
    if (raw) value = JSON.parse(raw) as T;
  } catch {}
  cache.set(key, { raw, value });
  return value;
}

export function writeLocal<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
  listeners.forEach((l) => l());
}

export function useLocalStore<T>(key: string, fallback: T): [T, (value: T) => void] {
  const value = useSyncExternalStore(
    (l) => { listeners.add(l); return () => listeners.delete(l); },
    () => read(key, fallback),
    () => fallback,
  );
  return [value, (v: T) => writeLocal(key, v)];
}
