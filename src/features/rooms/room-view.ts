import type { Room } from '@/domain/tenant';
import { compareRoomNumbers } from '@/lib/format';
import { SAMPLE } from '@/lib/sample';

/** Floor from the room number (no floor field in the API): "203" → 2, "A-01" → 1, otherwise null. */
export function floorOf(number: string): number | null {
  const digits = /^(\d+)\d{2}$/.exec(number);
  if (digits) return Number(digits[1]);
  const letter = /^([A-Za-z])-?\d/.exec(number);
  return letter ? letter[1].toUpperCase().charCodeAt(0) - 64 : null;
}

/** `none` = occupied, no bill yet (the real state until a billing API exists). */
export type PayState = { kind: 'none' } | { kind: 'paid' } | { kind: 'due' } | { kind: 'late'; days: number } | { kind: 'repair' };

/** SAMPLE payment state per occupied room (no billing API yet); deterministic so it doesn't flicker. */
export function samplePayState(roomId: string): PayState {
  if (!SAMPLE) return { kind: 'none' };
  const h = [...roomId].reduce((t, c) => (t * 31 + c.charCodeAt(0)) >>> 0, 7) % 20;
  if (h < 2) return { kind: 'late', days: h + 2 };
  if (h < 4) return { kind: 'due' };
  if (h === 4) return { kind: 'repair' };
  return { kind: 'paid' };
}

export type FloorGroup = { floor: number | null; label: string; rooms: Room[] };

export function groupByFloor(rooms: Room[]): FloorGroup[] {
  const map = new Map<number | null, Room[]>();
  for (const r of [...rooms].sort((a, b) => compareRoomNumbers(a.number, b.number))) {
    const f = floorOf(r.number);
    map.set(f, [...(map.get(f) ?? []), r]);
  }
  return [...map.entries()]
    .sort(([a], [b]) => (b ?? -1) - (a ?? -1))
    .map(([floor, list]) => ({ floor, label: floor === null ? 'Lainnya' : `Lantai ${floor}`, rooms: list }));
}

/** Room type look on the floor plan: colour by order of appearance, icon guessed from the name. */
export const ROOM_TYPE_COLORS = ['#3A4AFF', '#7A3EE0', '#D9540B', '#0F8A6A', '#C2185B', '#141633'];
export const TYPE_ICON_CHOICES = [
  { key: 'bed', label: 'Standar' },
  { key: 'ac', label: 'AC' },
  { key: 'star', label: 'Premium' },
  { key: 'bath', label: 'KM dalam' },
  { key: 'door', label: 'Kamar' },
  { key: 'user', label: 'Single' },
  { key: 'users', label: 'Berdua' },
  { key: 'spark', label: 'Baru' },
] as const;
export type TypeIconKind = (typeof TYPE_ICON_CHOICES)[number]['key'];

/** Default icon guessed from the type name until the owner picks one. */
export function typeIconKind(name: string): TypeIconKind {
  const n = name.toLowerCase();
  if (/\bac\b|pendingin/.test(n)) return 'ac';
  if (/vip|deluxe|suite|premium|eksklusif/.test(n)) return 'star';
  if (/km dalam|kamar mandi dalam/.test(n)) return 'bath';
  return 'bed';
}
