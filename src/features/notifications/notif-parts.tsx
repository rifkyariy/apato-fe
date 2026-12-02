'use client';

import { AlertTriangleIcon, BellIcon, UsersIcon, WalletIcon, WrenchIcon } from '@/components/ui';
import { useLocalStore } from '@/lib/local-store';

import { INITIAL_UNREAD, type NotifCategory } from './sample-data';

const ICONS: Record<NotifCategory, typeof BellIcon> = { pay: WalletIcon, late: AlertTriangleIcon, fix: WrenchIcon, ten: UsersIcon, sys: BellIcon };

export function NotifIcon({ cat }: { cat: NotifCategory }) {
  const Icon = ICONS[cat];
  return <span className={`fc-ico ${cat === 'late' || cat === 'fix' ? 'fc-ico--hot' : 'fc-ico--cool'}`} aria-hidden="true"><Icon /></span>;
}

export const NOTIF_FILTERS = [
  { value: 'all', label: 'Semua' }, { value: 'pay', label: 'Pembayaran' }, { value: 'fix', label: 'Perbaikan' },
  { value: 'ten', label: 'Penyewa' }, { value: 'sys', label: 'Sistem' },
] as const;
export type NotifFilter = (typeof NOTIF_FILTERS)[number]['value'];
export const matchesFilter = (cat: NotifCategory, f: NotifFilter) => f === 'all' || cat === f || (f === 'pay' && cat === 'late');

const NONE: string[] = [];

export function useNotifRead() {
  const [read, setRead] = useLocalStore('ap_notif_read', NONE);
  const unread = INITIAL_UNREAD.filter((id) => !read.includes(id));
  return { unread, isUnread: (id: string) => unread.includes(id), markAll: () => setRead(INITIAL_UNREAD) };
}
