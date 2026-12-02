'use client';

import { useSyncExternalStore } from 'react';

import type { BankCode } from '@/lib/payment-brands';

export type PayoutAccount = { bank: BankCode; holder: string; last4: string };

// ponytail: no payout-account API yet (BACKEND-GAPS.md), so it lives in this browser only.
// Only the last 4 digits are kept; the full number is never stored client-side.
// Keyed per user so two accounts on one browser never see each other's payout account.
const keyFor = (userId: string) => `ap_payout_account:${userId}`;
const listeners = new Set<() => void>();
let cached: { raw: string | null; value: PayoutAccount | null } = { raw: null, value: null };

function read(userId: string): PayoutAccount | null {
  const raw = localStorage.getItem(keyFor(userId));
  if (raw !== cached.raw) {
    try {
      cached = { raw, value: raw ? (JSON.parse(raw) as PayoutAccount) : null };
    } catch {
      cached = { raw, value: null };
    }
  }
  return cached.value;
}

export function savePayoutAccount(userId: string, account: PayoutAccount): void {
  localStorage.setItem(keyFor(userId), JSON.stringify(account));
  listeners.forEach((l) => l());
}

export function usePayoutAccount(userId: string): PayoutAccount | null {
  return useSyncExternalStore(
    (l) => { listeners.add(l); return () => listeners.delete(l); },
    () => read(userId),
    () => null,
  );
}

export const maskedNumber = (last4?: string) => `•••• •••• •••• ${last4 || '••••'}`;
