import { sample } from '@/lib/sample';

// ponytail: no notifications API yet (BACKEND-GAPS.md); design L14 sample feed.
export type NotifCategory = 'pay' | 'late' | 'fix' | 'ten' | 'sys';
export type Notif = { id: string; cat: NotifCategory; group: string; title: string; sub: string; time: string; action: string; href: string };

export const SAMPLE_NOTIFS: Notif[] = sample<Notif>([
  { id: 'n1', cat: 'pay', group: 'Hari ini', title: 'Pembayaran diterima', sub: 'Hana Lestari · Kos Melati 201 · Rp 1.250.000', time: '10 menit lalu', action: 'Kuitansi', href: '/finance/bills' },
  { id: 'n2', cat: 'late', group: 'Hari ini', title: 'Tagihan telat 5 hari', sub: 'Rina Aulia · Kos Melati 203 · Rp 1.250.000', time: '1 jam lalu', action: 'Catat bayar', href: '/finance/bills' },
  { id: 'n3', cat: 'fix', group: 'Hari ini', title: 'Laporan kerusakan baru', sub: 'Kos Melati 102 · Keran bocor · 2 foto', time: '3 jam lalu', action: 'Tugaskan', href: '/maintenance' },
  { id: 'n4', cat: 'ten', group: 'Kemarin', title: 'Ajuan sewa baru', sub: 'Tono Wijaya · Kos Melati 204', time: '19.20', action: 'Tinjau', href: '/tenants' },
  { id: 'n5', cat: 'sys', group: 'Kemarin', title: 'Kontrak berakhir 30 hari lagi', sub: 'Fajar Nugroho · Kos Melati 202', time: '08.00', action: 'Perpanjang', href: '/tenants' },
  { id: 'n6', cat: 'pay', group: 'Kemarin', title: 'Pembayaran diterima', sub: 'Maya Fitri · Kos Kenanga A-02 · Rp 1.150.000', time: '07.45', action: 'Kuitansi', href: '/finance/bills' },
  { id: 'n7', cat: 'fix', group: 'Minggu ini', title: 'Perbaikan selesai', sub: 'Wisma Anggrek · Pompa air · Rp 250.000', time: 'Rab, 4 Nov', action: 'Lihat', href: '/maintenance' },
  { id: 'n8', cat: 'late', group: 'Minggu ini', title: 'Tagihan telat 2 hari', sub: 'Dimas Pratama · Kos Kenanga B-04 · Rp 1.100.000', time: 'Rab, 4 Nov', action: 'Catat bayar', href: '/finance/bills' },
  { id: 'n9', cat: 'ten', group: 'Minggu ini', title: 'Penyewa check-out', sub: 'Putri Ayu · Kos Melati 207 · deposit dikembalikan', time: 'Sen, 2 Nov', action: 'Lihat', href: '/tenants' },
  { id: 'n10', cat: 'sys', group: 'Minggu ini', title: 'Kuota WhatsApp hampir habis', sub: '410 dari 500 pesan terpakai bulan ini', time: 'Sen, 2 Nov', action: 'Tambah kuota', href: '/settings?tab=plan' },
]);
export const INITIAL_UNREAD = sample(['n1', 'n2', 'n3']);
