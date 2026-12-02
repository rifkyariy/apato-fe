const TZ = 'Asia/Jakarta';

/** Rp 1.250.000 */
export const formatRupiah = (amount: number) => `Rp ${new Intl.NumberFormat('id-ID').format(Math.round(amount))}`;

export const formatJuta = (amount: number) =>
  new Intl.NumberFormat('id-ID', { maximumFractionDigits: amount < 1_000_000 ? 2 : 1 }).format(amount / 1_000_000);

export const formatPercent = (value: number) =>
  `${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 }).format(value)}%`;

export function monthLabel(offset = 0, now = new Date()): string {
  const d = new Date(now.getFullYear(), now.getMonth() - offset, 15);
  return new Intl.DateTimeFormat('id-ID', { month: 'short', year: 'numeric', timeZone: TZ }).format(d).replace('.', '');
}

export function monthName(offset = 0, now = new Date()): string {
  const d = new Date(now.getFullYear(), now.getMonth() - offset, 15);
  return new Intl.DateTimeFormat('id-ID', { month: 'long', timeZone: TZ }).format(d);
}

export function dayLabel(day: number, now = new Date()): string {
  const d = new Date(now.getFullYear(), now.getMonth(), day);
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', timeZone: TZ }).format(d).replace('.', '');
}

export function greeting(now = new Date()): string {
  const hour = Number(new Intl.DateTimeFormat('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone: TZ }).format(now));
  if (hour < 11) return 'Selamat pagi';
  if (hour < 15) return 'Selamat siang';
  if (hour < 18) return 'Selamat sore';
  return 'Selamat malam';
}

export const compareRoomNumbers = (a: string, b: string) =>
  a.localeCompare(b, 'id', { numeric: true, sensitivity: 'base' });

/** Today in Jakarta as Y-m-d (the API validates dates in WIB). */
export const todayJakarta = (now = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(now);

/** "2026-11-03" → "3 Nov 2026" */
export const formatDate = (ymd: string) =>
  new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(`${ymd}T00:00:00Z`)).replace('.', '');

/** "+6281234567890" → "0812-3456-7890" */
export const formatPhone = (phone: string) => {
  const local = phone.replace(/^\+62/, '0');
  return local.replace(/^(\d{4})(\d{4})(\d+)$/, '$1-$2-$3');
};
