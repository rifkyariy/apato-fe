import { sample } from '@/lib/sample';

// ponytail: no billing / expenses API yet (BACKEND-GAPS.md). Design L8 / L8b / L8d sample numbers, in rupiah.
export const CASHFLOW = sample([
  { month: 'Jun', in: 21_800_000, out: 5_200_000 },
  { month: 'Jul', in: 25_900_000, out: 8_900_000 },
  { month: 'Agu', in: 23_100_000, out: 4_800_000 },
  { month: 'Sep', in: 26_400_000, out: 7_100_000 },
  { month: 'Okt', in: 22_700_000, out: 6_000_000 },
  { month: 'Nov', in: 27_600_000, out: 7_400_000 },
])

export const YEAR = sample([
  ['Des', 46, 14], ['Jan', 49, 19], ['Feb', 44, 13], ['Mar', 52, 17], ['Apr', 48, 24], ['Mei', 55, 15],
  ['Jun', 51, 20], ['Jul', 58, 16], ['Agu', 50, 22], ['Sep', 54, 14], ['Okt', 49, 18], ['Nov', 57.2, 19.8],
].map(([month, i, o]) => ({ month: month as string, in: (i as number) * 1e6, out: (o as number) * 1e6 })));

export const EXPENSE_CATEGORIES = sample([
  { name: 'Listrik', amount: 2_800_000, color: 'var(--ap-primary)' },
  { name: 'Gaji', amount: 2_000_000, color: 'var(--ap-ink)' },
  { name: 'Perbaikan', amount: 1_100_000, color: '#ff6a1a' },
  { name: 'Air', amount: 900_000, color: '#9aa4ff' },
  { name: 'Lainnya', amount: 600_000, color: '#c3c8dc' },
])

export type Txn = { date: string; title: string; category: string; method: string; amount: number };
export const TRANSACTIONS: Txn[] = sample<Txn>([
  { date: '6 Nov', title: 'Sewa kamar 101', category: 'Sewa', method: 'VA BCA', amount: 1_200_000 },
  { date: '5 Nov', title: 'Servis AC kamar 206', category: 'Perbaikan', method: 'Transfer', amount: -450_000 },
  { date: '3 Nov', title: 'Sewa kamar 205', category: 'Sewa', method: 'QRIS', amount: 1_250_000 },
  { date: '2 Nov', title: 'Token listrik bersama', category: 'Utilitas', method: 'Tunai', amount: -1_500_000 },
  { date: '1 Nov', title: 'Gaji penjaga kos', category: 'Gaji', method: 'Transfer', amount: -2_000_000 },
  { date: '1 Nov', title: 'Sewa kamar 202', category: 'Sewa', method: 'QRIS', amount: 1_250_000 },
  { date: '1 Nov', title: 'Tagihan PDAM', category: 'Utilitas', method: 'Autodebet', amount: -380_000 },
])

export const REPORTS = sample([
  { title: 'November 2026', sub: 'Berjalan · diperbarui tiap hari', final: false },
  { title: 'Oktober 2026', sub: 'Laba rugi, arus kas, tagihan · 3 halaman', final: true },
  { title: 'September 2026', sub: 'Laba rugi, arus kas, tagihan · 3 halaman', final: true },
  { title: 'Agustus 2026', sub: 'Laba rugi, arus kas, tagihan · 3 halaman', final: true },
  { title: 'Laporan tahunan 2025', sub: 'Semua properti · 12 bulan', final: true, yearly: true },
])

export const REPORT_TEMPLATES = [
  { title: 'Laba rugi', sub: 'Pendapatan, biaya, laba bersih' },
  { title: 'Arus kas', sub: 'Uang masuk & keluar per bulan' },
  { title: 'Tagihan & tunggakan', sub: 'Status bayar per penyewa' },
  { title: 'Ringkasan pajak', sub: 'PPh final sewa 10%' },
];

export const LATE_FEE = 25_000;
export const ELECTRICITY = 85_000;
