/** SAMPLE DATA for dashboard sections without an API yet (payments, bills, repairs). Shown with a "Data contoh" badge; delete once real APIs exist. */

export const sampleMoneyByProperty = [
  { billed: 27_600_000, collected: 24_100_000, arrears: 3_500_000, arrearsTenants: 3, paid: 15, late: 3, contact: 4 },
  { billed: 18_400_000, collected: 15_200_000, arrears: 1_100_000, arrearsTenants: 1, paid: 11, late: 1, contact: 2 },
  { billed: 11_200_000, collected: 9_300_000, arrears: 950_000, arrearsTenants: 1, paid: 8, late: 1, contact: 1 },
] as const;

export const sampleGrowthByProperty = [4, 7, 3] as const;
export const sampleGrowthAll = 6;

type SampleRow = { property: number; room: number };

export const sampleActions: (SampleRow & {
  name: string;
  amount: number;
  status: { kind: 'late'; days: number } | { kind: 'unpaid' } | { kind: 'due'; day: number };
})[] = [
  { name: 'Rina Aulia', property: 0, room: 4, amount: 1_250_000, status: { kind: 'late', days: 5 } },
  { name: 'Dimas Pratama', property: 1, room: 3, amount: 1_100_000, status: { kind: 'late', days: 2 } },
  { name: 'Sari Nuraini', property: 2, room: 6, amount: 950_000, status: { kind: 'unpaid' } },
  { name: 'Andi Hidayat', property: 0, room: 2, amount: 1_200_000, status: { kind: 'due', day: 8 } },
];

export const sampleRepairs: (Omit<SampleRow, 'room'> & {
  room: number | null;
  title: string;
  detail: string;
  urgent?: boolean;
  progress?: number;
})[] = [
  { title: 'AC bocor & tidak dingin', property: 0, room: 5, detail: 'Pak Joko · target 2 hari lagi', urgent: true, progress: 60 },
  { title: 'Pompa air mati', property: 1, room: null, detail: '1 hari', urgent: true },
  { title: 'Keran bocor', property: 0, room: 1, detail: 'dilaporkan 3 jam lalu' },
];

export const sampleMonthlyCollected = [62, 70, 78, 74, 80, 85] as const;

export const sampleDueSoon: (SampleRow & { name: string; day: number })[] = [
  { name: 'Andi Hidayat', property: 0, room: 2, day: 8 },
  { name: 'Maya Fitri', property: 1, room: 1, day: 10 },
  { name: 'Yoga Kurnia', property: 2, room: 2, day: 12 },
  { name: 'Galih Saputra', property: 0, room: 5, day: 13 },
  { name: 'Nadia Azzahra', property: 1, room: 4, day: 13 },
  { name: 'Tono Wijaya', property: 0, room: 3, day: 14 },
];
