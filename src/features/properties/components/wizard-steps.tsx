'use client';

import { useState, type ReactNode } from 'react';

import {
  Alert, BrandLogo, CalendarIcon, CardIcon, CashIcon, CheckIcon, ChevronRightIcon, ChoiceTiles, CloseIcon, Combobox, cn, DoorIcon,
  ImageIcon, MapPinIcon, MoneyInput, NumberStepper, PhoneIcon, PlusIcon, QrIcon, SelectField, StatusDot, Tag, TextField,
  ToggleRow, TrashIcon, UserIcon, UsersIcon, WrenchIcon,
} from '@/components/ui';
import { CITIES } from '@/lib/cities';
import { bankName, METHOD_BRANDS, type BankCode } from '@/lib/payment-brands';
import { PayoutAccountForm, type PayoutDraft } from '@/features/payout/components/payout-account-form';
import { PayoutCard } from '@/features/payout/components/payout-card';
import { usePayoutAccount } from '@/features/payout/payout-account';
import { floorOf } from '@/features/rooms/room-view';
import { formatRupiah } from '@/lib/format';

import { cellTypes, roomLabel, type NumberFormat } from '../room-plan';
import {
  assignedRooms, MAX_PHOTOS, METHOD_LABELS, TYPE_COLORS, totalRooms, type PaymentMethod, type PropertyKind, type StepErrors,
  type WizardState,
} from './wizard-state';

type StepProps = { state: WizardState; set: (s: WizardState) => void; errors: StepErrors };

function StepLayout({ title, chip, intro, children, preview }: {
  title: string;
  chip?: string;
  intro?: string;
  children: ReactNode;
  preview: ReactNode;
}) {
  return (
    <div className="wz">
      <div className="wz__form">
        {title && <h2 className="h2">{title}{chip && <span className="ap-chip wz__chip">{chip}</span>}</h2>}
        {intro && <p className="cap wz__intro">{intro}</p>}
        {children}
      </div>
      <aside className="wz__preview" aria-label="Pratinjau">
        <span className="eyebrow">PRATINJAU</span>
        {preview}
      </aside>
    </div>
  );
}

// ---------------------------------------------------------------- 1 · Info properti
const KINDS: { value: PropertyKind; label: string; icon: ReactNode }[] = [
  { value: 'Putra', label: 'Putra', icon: <UserIcon /> },
  { value: 'Putri', label: 'Putri', icon: <UserIcon /> },
  { value: 'Campur', label: 'Campur', icon: <UsersIcon /> },
];
const cityOptions = CITIES.map(([city, province]) => ({ value: city, label: city, sub: province }));
export const provinceOf = (city: string) => CITIES.find(([c]) => c === city)?.[1];

export function InfoStep({ state, set, errors }: StepProps) {
  const info = state.info;
  const patch = (p: Partial<WizardState['info']>) => set({ ...state, info: { ...info, ...p } });

  const addPhotos = (files: FileList | null) => {
    // ponytail: photos are local previews only (no upload API yet, see BACKEND-GAPS.md).
    const urls = Array.from(files ?? []).filter((f) => f.type.startsWith('image/')).map((f) => URL.createObjectURL(f));
    patch({ photos: [...info.photos, ...urls].slice(0, MAX_PHOTOS) });
  };

  return (
    <StepLayout title="Info properti" preview={<PropertyPreview state={state} />}>
      <div className="wz__grid">
        <TextField className="wz__full" label="Nama properti" placeholder="mis. Kos Mawar" maxLength={100}
          value={info.name} onChange={(e) => patch({ name: e.target.value })} error={errors.name} />
        <div className="wz__full">
          <ChoiceTiles legend="Jenis" name="kind" options={KINDS} value={info.kind} onChange={(kind) => patch({ kind })} />
        </div>
        <TextField className="wz__full" label="Alamat" placeholder="Nama jalan, nomor, kelurahan" maxLength={400}
          value={info.street} onChange={(e) => patch({ street: e.target.value })} error={errors.street} />
        <div className="wz__full">
          <Combobox label="Kota / kabupaten" options={cityOptions} value={info.city} onChange={(city) => patch({ city })}
            placeholder="Pilih kota" placeholderSub="Ketik untuk mencari" icon={<MapPinIcon />}
            searchPlaceholder="Cari kota atau provinsi…" emptyTitle="Kota tidak ditemukan" emptyText="Coba nama kota atau provinsi lain"
            error={errors.city} />
        </div>
        <TextField className="wz__postal" label="Kode pos" placeholder="16424" inputMode="numeric" maxLength={5}
          value={info.postal} onChange={(e) => patch({ postal: e.target.value.replace(/\D/g, '') })} error={errors.postal} />
        <div className="ap-field wz__full">
          <span className="ap-field__label">Foto properti <span className="cap">· maks {MAX_PHOTOS}</span></span>
          <div className="wz__photos">
            {info.photos.map((src, i) => (
              <div key={src} className="wz__photo">
                {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
                <img src={src} alt={`Foto ${i + 1}`} />
                {i === 0 && <span className="wz__cover">Sampul</span>}
                <button type="button" className="wz__photo-x" aria-label={`Hapus foto ${i + 1}`}
                  onClick={() => patch({ photos: info.photos.filter((p) => p !== src) })}>
                  <CloseIcon width={14} height={14} />
                </button>
              </div>
            ))}
            {info.photos.length < MAX_PHOTOS && (
              <label className="wz__photo-add">
                <PlusIcon width={18} height={18} /><span>Tambah foto</span>
                <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => addPhotos(e.target.files)} />
              </label>
            )}
          </div>
        </div>
      </div>
    </StepLayout>
  );
}

export function PropertyPreview({ state, done }: { state: WizardState; done?: boolean }) {
  const { info } = state;
  const filled = [info.name, info.kind, info.street, info.city].filter(Boolean).length + (info.photos.length ? 1 : 0);
  const pct = done ? 100 : Math.round((filled / 5) * 100);
  return (
    <div className="wz-card">
      <div className="wz-card__photo">
        {info.photos[0]
          // eslint-disable-next-line @next/next/no-img-element -- local blob preview
          ? <><img src={info.photos[0]} alt="Foto properti" />{info.photos.length > 1 && <span className="wz-card__count">{info.photos.length} foto</span>}</>
          : <span className="wz-card__nophoto"><ImageIcon /><span>Belum ada foto</span></span>}
      </div>
      <div className="wz-card__body">
        <div className="wz-row">
          <Tag className={cn(!info.city && 'is-placeholder')}>{info.city || 'Kota'}</Tag>
          <span className="cap">{totalRooms(state)} kamar · {state.plan.floors} lantai</span>
        </div>
        <b className={cn('wz-card__name', !info.name && 'is-placeholder')}>{info.name || 'Nama properti'}</b>
        <span className={cn('cap', !(info.kind || info.street) && 'is-placeholder')}>{info.kind || 'Jenis'} · {info.street || 'Alamat properti'}</span>
        <div className="meter meter--sm"><div className="meter__fill ap-hatch" style={{ width: `${pct}%` }} /></div>
        <span className="cap">{done ? 'Profil lengkap · aktif' : `${filled} dari 5 info terisi`}</span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- 2 · Kamar
const FORMATS: { value: NumberFormat; label: string; icon: ReactNode }[] = [
  { value: 'floor', label: '101, 102…', icon: <DoorIcon /> },
  { value: 'letter', label: 'A-01, A-02…', icon: <DoorIcon /> },
  { value: 'sequence', label: '01, 02…', icon: <DoorIcon /> },
  { value: 'custom', label: 'Kustom', icon: <WrenchIcon /> },
];

/** `existing` (Tambah kamar): rooms already in the property, shown muted in the preview; also drops the step title. */
/** `maxRooms` (plan quota left) caps floors × rooms per floor so the form can't plan more than the package allows. */
export function RoomsStep({ state, set, errors, existing, leadField, maxRooms }: StepProps & { existing?: string[]; leadField?: ReactNode; maxRooms?: number }) {
  const { plan, types } = state;
  const total = totalRooms(state);
  const assigned = assignedRooms(state);
  const setPlan = (p: Partial<typeof plan>) => set({ ...state, plan: { ...plan, ...p }, assign: undefined });
  const setType = (i: number, p: Partial<(typeof types)[number]>) =>
    set({ ...state, types: types.map((t, j) => (j === i ? { ...t, ...p } : t)), assign: 'count' in p ? undefined : state.assign });
  const shownFloors = Math.min(plan.floors, 3);
  const shownPer = Math.min(plan.perFloor, 4);

  return (
    <StepLayout title={existing ? '' : 'Kamar'} preview={<PaintMap state={state} set={set} existing={existing} />}>
      <div className="wz__grid">
        <div className="wz__full wz__pair">
          {leadField}
          <div className="ap-field">
            <span className="ap-field__label">Jumlah lantai</span>
            <NumberStepper label="jumlah lantai" value={plan.floors} min={1}
              max={maxRooms !== undefined ? Math.max(1, Math.min(20, Math.floor(maxRooms / plan.perFloor))) : 20} onChange={(floors) => setPlan({ floors })} />
          </div>
          <div className="ap-field">
            <span className="ap-field__label">Kamar per lantai</span>
            <NumberStepper label="kamar per lantai" value={plan.perFloor} min={1}
              max={maxRooms !== undefined ? Math.max(1, Math.min(40, Math.floor(maxRooms / plan.floors))) : 40} onChange={(perFloor) => setPlan({ perFloor })} />
          </div>
        </div>
        <div className="wz__full">
          <ChoiceTiles legend="Format nomor kamar" name="format" columns={4} options={FORMATS} value={plan.format}
            onChange={(format) => setPlan({ format })} />
        </div>
        {plan.format === 'custom' && (
          <>
            <TextField label="Awalan" placeholder="mis. MW- atau A" maxLength={10} value={plan.prefix}
              onChange={(e) => setPlan({ prefix: e.target.value })} error={errors.prefix} />
            <TextField label="Mulai dari nomor" placeholder="1" inputMode="numeric" value={String(plan.start)}
              onChange={(e) => setPlan({ start: Math.max(0, Number(e.target.value.replace(/\D/g, '')) || 0) })} />
          </>
        )}

        <div className="wz__panel wz__full">
          <span className="cap wz__strong">Pratinjau nomor</span>
          {Array.from({ length: shownFloors }, (_, f) => (
            <div key={f} className="wz__numrow">
              <span className="cap">Lantai {f + (plan.firstFloor ?? 1)}</span>
              {Array.from({ length: shownPer }, (_, r) => <span key={r} className="wz__num">{roomLabel(plan, f + 1, r + 1)}</span>)}
              {plan.perFloor > shownPer && <span className="cap">… {roomLabel(plan, f + 1, plan.perFloor)}</span>}
            </div>
          ))}
          {plan.floors > 3 && (
            <span className="cap">+ {plan.floors - 3} lantai lagi · terakhir {roomLabel(plan, plan.floors, plan.perFloor)}</span>
          )}
          {errors.plan && <p className="ap-field__error">{errors.plan}</p>}
        </div>

        <div className="ap-field wz__full">
          <span className="ap-field__label">Tipe &amp; harga</span>
          <div className="wz__panel wz__types">
            <div className="wz__trow wz__trow--head" aria-hidden="true">
              <span>Nama tipe</span><span>Harga / bulan</span><span>Jumlah</span><span />
            </div>
            {types.map((t, i) => (
              <div key={i} className="wz__trow">
                <input className="wz__tinput" aria-label={`Nama tipe ${i + 1}`} placeholder="mis. Deluxe · AC · KM dalam" value={t.name}
                  aria-invalid={errors[`type.${i}.name`] ? true : undefined} title={errors[`type.${i}.name`]}
                  onChange={(e) => setType(i, { name: e.target.value })} />
                <MoneyInput label={`Harga tipe ${i + 1} per bulan`} placeholder="mis. 1.500.000" value={t.price} invalid={!!errors[`type.${i}.price`]}
                  onChange={(price) => setType(i, { price })} />
                <NumberStepper size="sm" label={`jumlah kamar tipe ${i + 1}`} value={t.count} min={0} max={total}
                  onChange={(count) => setType(i, { count })} />
                <button type="button" className="ap-icon-btn ap-icon-btn--sm" aria-label={`Hapus tipe ${i + 1}`}
                  disabled={types.length === 1} onClick={() => set({ ...state, types: types.filter((_, j) => j !== i), assign: undefined })}>
                  <TrashIcon />
                </button>
              </div>
            ))}
            <div className="wz-row">
              <button type="button" className="ap-link-btn"
                onClick={() => set({ ...state, types: [...types, { name: '', price: 0, count: Math.max(0, total - assigned) }] })}>
                <PlusIcon /> Tambah tipe
              </button>
              {assigned === total
                ? <span className="ap-chip"><StatusDot status="paid" />{assigned} dari {total} kamar</span>
                : <span className="ap-chip"><StatusDot status="late" />
                  {assigned < total ? `${total - assigned} dari ${total} kamar belum punya tipe` : `${assigned - total} kamar melebihi total ${total}`}
                </span>}
            </div>
          </div>
          {(errors.types || Object.keys(errors).some((k) => k.startsWith('type.'))) && (
            <p className="ap-field__error">{errors.types ?? 'Lengkapi nama dan harga setiap tipe.'}</p>
          )}
        </div>

      </div>
    </StepLayout>
  );
}

/**
 * One room map: existing rooms grey, new rooms coloured by type. Select like a file list
 * (click, Shift = range, Ctrl/Cmd = add; click a floor to take it all), then pick a type.
 */
function PaintMap({ state, set, existing = [] }: { state: WizardState; set: (s: WizardState) => void; existing?: string[] }) {
  const { plan, types } = state;
  const [sel, setSel] = useState<Set<number>>(new Set());
  const [anchor, setAnchor] = useState<number | null>(null);
  const [help, setHelp] = useState(false);
  const cells = cellTypes(plan, types, state.assign);
  const total = plan.floors * plan.perFloor;
  const name = (ti: number) => types[ti]?.name.trim() || `Tipe ${ti + 1}`;
  const color = (ti: number) => TYPE_COLORS[ti % TYPE_COLORS.length];

  const floors = new Map<number, { old: string[]; idx: number[] }>();
  const row = (f: number) => floors.get(f) ?? floors.set(f, { old: [], idx: [] }).get(f)!;
  existing.forEach((n) => row(floorOf(n) ?? 0).old.push(n));
  for (let f = 0; f < plan.floors; f++) {
    for (let r = 0; r < plan.perFloor; r++) row(f + (plan.firstFloor ?? 1)).idx.push(f * plan.perFloor + r);
  }
  const label = (i: number) => roomLabel(plan, Math.floor(i / plan.perFloor) + 1, (i % plan.perFloor) + 1);

  const pick = (ids: number[], e: { shiftKey: boolean; ctrlKey: boolean; metaKey: boolean }, i?: number) => {
    const add = e.ctrlKey || e.metaKey;
    if (i !== undefined && e.shiftKey && anchor !== null) {
      const range = Array.from({ length: Math.abs(i - anchor) + 1 }, (_, k) => Math.min(i, anchor) + k);
      setSel(new Set(add ? [...sel, ...range] : range));
      return;
    }
    const allIn = ids.every((x) => sel.has(x));
    setSel(add ? new Set(allIn ? [...sel].filter((x) => !ids.includes(x)) : [...sel, ...ids]) : new Set(ids));
    if (i !== undefined) setAnchor(i);
  };
  const apply = (ti: number | null) => {
    const next = [...cells];
    sel.forEach((i) => { next[i] = ti; });
    set({ ...state, assign: next, types: types.map((t, k) => ({ ...t, count: next.filter((v) => v === k).length })) });
    setSel(new Set());
  };
  const empty = cells.filter((c) => c === null).length;

  return (
    <div className="paint" onKeyDown={(e) => e.key === 'Escape' && setSel(new Set())}>
      <div className="wz-row">
        <b className="wz__strong">Denah kamar</b>
        <span className="row">
          <span className="cap">{existing.length ? `${existing.length} + ${total}` : total} kamar</span>
          <button type="button" className="paint__help" aria-label="Cara memilih kamar" aria-expanded={help} onClick={() => setHelp(!help)}>?</button>
        </span>
      </div>
      {help && (
        <div className="paint__tips">
          <b>Cara memilih kamar</b>
          <span><kbd>Klik</kbd> pilih satu kamar</span>
          <span><kbd>Shift</kbd> + klik pilih rentang dari kamar terakhir</span>
          <span><kbd>Ctrl</kbd> + klik tambah atau lepas satu kamar (Mac: <kbd>⌘</kbd>)</span>
          <span><kbd>Lt</kbd> klik nama lantai untuk memilih satu lantai</span>
          <span><kbd>Esc</kbd> batalkan pilihan</span>
          <span className="cap">Lalu klik tipe di bawah denah untuk menerapkannya.</span>
        </div>
      )}
      {[...floors].sort(([a], [b]) => a - b).map(([f, { old, idx }]) => (
        <div key={f} className="wz-map__row">
          {idx.length
            ? <button type="button" className="paint__floor" title={`Pilih semua kamar baru di lantai ${f}`} onClick={(e) => pick(idx, e)}>Lt {f}</button>
            : <span className="cap">{f ? `Lt ${f}` : 'Lain'}</span>}
          <div className="wz-map__cells">
            {old.map((n) => <i key={n} className="wz-map__cell is-existing" title={`${n} · sudah ada`}>{n}</i>)}
            {idx.map((i) => {
              const t = cells[i];
              return (
                <button key={i} type="button" aria-pressed={sel.has(i)}
                  className={cn('wz-map__cell paint__cell', t === null && 'is-empty', sel.has(i) && 'is-sel')}
                  style={t === null ? undefined : { background: color(t) }}
                  title={`${label(i)} · ${t === null ? 'belum ada tipe' : name(t)}`} onClick={(e) => pick([i], e, i)}>
                  {label(i)}
                </button>
              );
            })}
          </div>
        </div>
      ))}
      <div className="paint__bar">
        <span className="cap">
          {sel.size ? <><b>{sel.size} kamar dipilih</b> · jadikan:</> : 'Pilih kamar atau lantai dulu, lalu pilih tipenya.'}
        </span>
        <div className="paint__brushes">
          {types.map((_, ti) => (
            <button key={ti} type="button" className="paint__brush" disabled={!sel.size} onClick={() => apply(ti)}>
              <i style={{ background: color(ti) }} />{name(ti)}<span className="cap">{types[ti].count}</span>
            </button>
          ))}
          <button type="button" className="paint__brush" disabled={!sel.size} onClick={() => apply(null)}><CloseIcon />Kosongkan</button>
          {sel.size > 0 && <button type="button" className="ap-link-btn" onClick={() => setSel(new Set())}>Batal pilih</button>}
        </div>
        <span className="cap">
          {existing.length > 0 && <><i className="paint__key is-existing" />Sudah ada · </>}
          {empty ? <><i className="paint__key is-empty" />{empty} belum ada tipe</> : 'Semua kamar baru sudah punya tipe'}
        </span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- 3 · Pembayaran
const METHODS: { value: PaymentMethod; label: string; icon: ReactNode }[] = [
  { value: 'va', label: METHOD_LABELS.va, icon: <CardIcon /> },
  { value: 'qr', label: METHOD_LABELS.qr, icon: <QrIcon /> },
  { value: 'ew', label: METHOD_LABELS.ew, icon: <PhoneIcon /> },
  { value: 'tn', label: METHOD_LABELS.tn, icon: <CashIcon /> },
];

export function PaymentStep({ state, set, errors, owner }: StepProps & { owner: { id: string; name: string } }) {
  const ownerName = owner.name;
  const pay = state.payment;
  const saved = usePayoutAccount(owner.id);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState<PayoutDraft>();
  const patch = (p: Partial<typeof pay>) => set({ ...state, payment: { ...pay, ...p } });
  const toggle = (m: PaymentMethod) =>
    patch({ methods: pay.methods.includes(m) ? pay.methods.filter((x) => x !== m) : [...pay.methods, m] });
  const showForm = adding || !saved;
  const preview = showForm && draft
    ? { bank: draft.bank, holder: draft.holder, last4: draft.number.slice(-4) || undefined }
    : { bank: saved?.bank, holder: saved?.holder ?? ownerName, last4: saved?.last4 };

  return (
    <StepLayout title="Tagihan & pembayaran" preview={<PaymentPreview state={state} card={preview} />}>
      <div className="wz__grid">
        <SelectField label="Jatuh tempo" value={pay.due} onChange={(e) => patch({ due: e.target.value as typeof pay.due })}>
          <option value="first">Tanggal 1</option>
          <option value="move-in">Tanggal masuk</option>
        </SelectField>
        <div className="ap-field">
          <span className="ap-field__label">Denda per hari</span>
          <MoneyInput tone="soft" label="Denda per hari" value={pay.fine} onChange={(fine) => patch({ fine })} />
        </div>
        <div className="wz__full">
          <ChoiceTiles legend="Metode pembayaran penyewa" name="methods" multiple columns={4} options={METHODS}
            value={pay.methods} onChange={toggle} />
          {errors.methods && <p className="ap-field__error">{errors.methods}</p>}
        </div>
        {saved && (
          <SelectField className="wz__full" label="Rekening pencairan" value={adding ? 'new' : 'saved'}
            onChange={(e) => setAdding(e.target.value === 'new')}>
            <option value="saved">{bankName(saved.bank)} •••• {saved.last4} · {saved.holder}</option>
            <option value="new">+ Tambah rekening baru</option>
          </SelectField>
        )}
        {showForm && (
          <div className="wz__full wz__panel">
            <span className="cap wz__strong">{saved ? 'Rekening baru' : 'Rekening pencairan'}</span>
            <PayoutAccountForm userId={owner.id} initial={null} defaultHolder={ownerName} onDraft={setDraft}
              onSaved={() => { setAdding(false); setDraft(undefined); }}
              onCancel={saved ? () => { setAdding(false); setDraft(undefined); } : undefined} />
          </div>
        )}
        <div className="wz__full">
          <ToggleRow title="Pengingat WA otomatis" description="H-3, hari H, dan H+3" checked={pay.reminder}
            onChange={(reminder) => patch({ reminder })} />
        </div>
      </div>
    </StepLayout>
  );
}

function PaymentPreview({ state, card }: { state: WizardState; card: { bank?: BankCode; holder: string; last4?: string } }) {
  const firstType = state.types.find((t) => t.price);
  return (
    <>
      <PayoutCard compact bank={card.bank} holder={card.holder} last4={card.last4} scope={state.info.name || 'Nama properti'} />
      <div className="wz-sheet wz-sheet--rows">
        <div className="wz-detail"><span className="wz-detail__ico"><CardIcon /></span><span className="cap">Sewa pertama</span>
          <b>{firstType ? formatRupiah(firstType.price) : 'Rp —'}</b></div>
        <div className="wz-detail"><span className="wz-detail__ico"><CalendarIcon /></span><span className="cap">Jatuh tempo</span>
          <b>{state.payment.due === 'first' ? 'Tanggal 1 tiap bulan' : 'Sesuai tanggal masuk'}</b></div>
        <div className="wz-detail"><span className="wz-detail__ico"><WrenchIcon /></span><span className="cap">Denda telat</span>
          <b>{state.payment.fine ? `${formatRupiah(state.payment.fine)} / hari` : 'Tanpa denda'}</b></div>
      </div>
      <div className="wz-sheet wz-sheet--rows">
        <span className="cap wz__strong wz-sheet__title">Penyewa bisa bayar dengan</span>
        {state.payment.methods.length === 0
          ? <span className="ap-tag ap-tag--danger wz-sheet__warn">Pilih minimal satu metode</span>
          : METHODS.filter((m) => state.payment.methods.includes(m.value)).map((m) => (
            <div key={m.value} className="wz-row wz-method">
              <span>{m.label}</span>
              <span className="wz-method__brands">
                {m.value === 'tn'
                  ? <span className="wz-cash">Ke pengelola</span>
                  : METHOD_BRANDS[m.value].map((b) => <BrandLogo key={b.logo} logo={b.logo} name={b.name} size="sm" />)}
              </span>
            </div>
          ))}
      </div>
    </>
  );
}

// ---------------------------------------------------------------- 4 · Selesai
export function SummaryStep({ state, result }: {
  state: WizardState;
  result: { created: number; requested: number; skipped: string[] };
}) {
  const { info, plan, payment } = state;
  const typeCount = state.types.filter((t) => t.count > 0).length;
  const methods = payment.methods.map((m) => METHOD_LABELS[m]).join(', ');
  const rows = [
    { title: 'Info properti', text: `${info.name} · ${info.city} · ${info.photos.length} foto` },
    {
      title: 'Kamar',
      text: `${result.created} kamar · ${typeCount} tipe · ${roomLabel(plan, 1, 1)}–${roomLabel(plan, plan.floors, plan.perFloor)}`,
    },
    { title: 'Pembayaran', text: `${methods} · jatuh tempo ${payment.due === 'first' ? 'tanggal 1' : 'tanggal masuk'}` },
  ];
  const later = [
    { title: 'Tambah penyewa', text: 'Isi penyewa yang sudah tinggal di sini', icon: <UsersIcon />, tone: 'primary' },
    { title: 'Atur fasilitas kamar', text: 'AC, KM dalam, WiFi, dan lainnya', icon: <CheckIcon />, tone: 'success' },
    { title: 'Undang tim', text: 'Ajak manajer atau penjaga kos', icon: <UserIcon />, tone: 'dark' },
  ];

  return (
    <div className="wz">
      <div className="wz__form">
        <div className="wz-done">
          <span className="wz-done__ico" aria-hidden="true"><CheckIcon /></span>
          <div>
            <h2 className="h2">{info.name} siap digunakan</h2>
            <span className="cap">Semua pengaturan bisa diubah kapan saja.</span>
          </div>
        </div>
        {result.skipped.length > 0 && (
          <Alert tone="warning" title={`${result.created} dari ${result.requested} kamar dibuat`}>
            Nomor {result.skipped.join(', ')} belum dibuat karena batas paket.
          </Alert>
        )}
        <div className="wz-sum">
          {rows.map((r) => (
            <div key={r.title} className="wz-sum__row">
              <span className="wz-sum__ico" aria-hidden="true"><CheckIcon /></span>
              <span><b>{r.title}</b><span className="cap">{r.text}</span></span>
            </div>
          ))}
        </div>
        <span className="eyebrow">LENGKAPI SEKARANG ATAU NANTI</span>
        <div className="wz-opts">
          {later.map((o) => (
            // ponytail: optional steps 4–6 not built yet; rows shown as in the design but not clickable.
            <div key={o.title} className="wz-opt" aria-disabled="true">
              <span className={`fc-ico wz-opt__ico--${o.tone}`} aria-hidden="true">{o.icon}</span>
              <span className="wz-opt__text"><b>{o.title}</b><span className="cap">{o.text}</span></span>
              <span className="ap-chip">Nanti</span>
              <ChevronRightIcon width={18} height={18} aria-hidden="true" />
            </div>
          ))}
        </div>
      </div>
      <aside className="wz__preview" aria-label="Pratinjau">
        <span className="eyebrow">PRATINJAU</span>
        <PropertyPreview state={state} done />
      </aside>
    </div>
  );
}
