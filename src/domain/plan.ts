/** Subscription plans. Room limits must match backend config/rumatkos.php `plans`. */
// ponytail: mirrored from the backend config; the API has no plan list endpoint yet (BACKEND-GAPS.md).
export const PLANS = [
  { key: 'starter', name: 'Starter', roomLimit: 20, monthlyPrice: 49_000, pitch: 'Untuk kos kecil yang baru mulai rapi.' },
  { key: 'growth', name: 'Growth', roomLimit: 50, monthlyPrice: 99_000, pitch: 'Untuk kos yang sedang bertambah kamar.' },
  { key: 'business', name: 'Business', roomLimit: 150, monthlyPrice: 199_000, pitch: 'Untuk pemilik beberapa kos sekaligus.' },
] as const;

export const PLAN_FEATURES = ['Maksimal 3 properti', 'Denah & kalender kamar', 'Catat penyewa, check-in, check-out', 'Ekspor data kapan saja'];
