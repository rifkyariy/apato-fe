import { allRoomNumbers, type RoomAssign, type RoomPlan, type RoomTypeDraft } from '../room-plan';

export type PropertyKind = 'Putra' | 'Putri' | 'Campur';
export type PaymentMethod = 'va' | 'qr' | 'ew' | 'tn';

export type WizardState = {
  info: { name: string; kind?: PropertyKind; street: string; city: string; postal: string; photos: string[] };
  plan: RoomPlan;
  types: RoomTypeDraft[];
  /** Per-room type from painting the map; dropped when the plan size or type list changes. */
  assign?: RoomAssign;
  payment: { due: 'first' | 'move-in'; fine: number; methods: PaymentMethod[]; reminder: boolean };
};

export const initialWizard: WizardState = {
  info: { name: '', street: '', city: '', postal: '', photos: [] },
  plan: { floors: 2, perFloor: 8, format: 'floor', prefix: '', start: 1 },
  types: [{ name: 'AC · KM dalam', price: 1_200_000, count: 8 }, { name: 'Non-AC', price: 850_000, count: 8 }],
  payment: { due: 'first', fine: 5_000, methods: ['va', 'qr', 'ew'], reminder: true },
};

export const MAX_PHOTOS = 6;
/** Backend per-request room limit (business-rules §5.2). */
export const MAX_ROOMS_PER_REQUEST = 200;
export const TYPE_COLORS = ['#3A4AFF', '#7A3EE0', '#D9540B', '#0F8A6A', '#C2185B', '#141633'];
export const METHOD_LABELS: Record<PaymentMethod, string> = { va: 'Virtual account', qr: 'QRIS', ew: 'E-wallet', tn: 'Tunai' };

export type StepErrors = Record<string, string>;

export const totalRooms = (s: WizardState) => s.plan.floors * s.plan.perFloor;
export const assignedRooms = (s: WizardState) => s.types.reduce((t, x) => t + x.count, 0);

export function composeAddress(info: WizardState['info'], province?: string): string {
  const cityLine = [info.city, province].filter(Boolean).join(', ') + (info.postal ? ` ${info.postal}` : '');
  return [info.street.trim(), cityLine.trim()].filter(Boolean).join('\n');
}

export function validateStep(step: number, s: WizardState): StepErrors {
  const e: StepErrors = {};
  if (step === 0) {
    if (!s.info.name.trim()) e.name = 'Nama properti wajib diisi.';
    if (!s.info.street.trim()) e.street = 'Alamat wajib diisi.';
    if (!s.info.city) e.city = 'Pilih kota atau kabupaten.';
    if (s.info.postal && !/^\d{5}$/.test(s.info.postal)) e.postal = 'Kode pos 5 angka.';
  }
  if (step === 1) {
    const total = totalRooms(s);
    if (total > MAX_ROOMS_PER_REQUEST) e.plan = `Maksimal ${MAX_ROOMS_PER_REQUEST} kamar sekali buat (sekarang ${total}).`;
    if (s.plan.format === 'custom' && !s.plan.prefix.trim()) e.prefix = 'Isi awalan nomor kamar.';
    if (new Set(allRoomNumbers(s.plan).map((n) => n.toLowerCase())).size !== total) {
      e.plan = 'Format ini menghasilkan nomor kamar ganda. Pilih format lain.';
    }
    s.types.forEach((t, i) => {
      if (!t.name.trim()) e[`type.${i}.name`] = 'Nama tipe wajib diisi.';
      if (!t.price) e[`type.${i}.price`] = 'Harga wajib diisi.';
    });
    if (assignedRooms(s) !== total) e.types = 'Jumlah kamar per tipe harus sama dengan total kamar.';
  }
  if (step === 2 && s.payment.methods.length === 0) e.methods = 'Pilih minimal satu metode.';
  return e;
}
