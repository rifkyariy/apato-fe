'use client';

import Link from 'next/link';
import { useMemo, useState, useTransition, type ReactNode } from 'react';

import { FormError } from '@/components/form-error';
import { DockHead, SideDock } from '@/components/layout/app-shell';
import {
  Avatar, BathIcon, BedIcon, SampleAction, UserCheckIcon, Button, SettingsIcon, SparkIcon, UserIcon, UsersIcon, ButtonLink, Card, ChevronRightIcon, Chip, cn, SampleBadge, DoorIcon, EmptyState, IconButton, PlusIcon, SelectField, SnowflakeIcon, StarIcon, StatusDot, Tag, TextField, TrashIcon,
  useConfirm, useToast,
} from '@/components/ui';
import type { FormState } from '@/domain/form';
import type { Room } from '@/domain/tenant';
import { formatDate, formatPhone, formatRupiah } from '@/lib/format';
import { initials } from '@/lib/property-avatar';
import { routes } from '@/lib/routes';
import { useLocalStore } from '@/lib/local-store';
import { SAMPLE } from '@/lib/sample';

import { deleteRoomsAction, deleteRoomAction, updateRoomAction } from '../actions';
import { floorOf, groupByFloor, ROOM_TYPE_COLORS, samplePayState, TYPE_ICON_CHOICES, typeIconKind, type FloorGroup, type PayState, type TypeIconKind } from '../room-view';


import './rooms.css';

type Filter = 'all' | 'none' | 'paid' | 'due' | 'late' | 'empty' | 'repair';
const FILTERS: { value: Filter; label: string }[] = SAMPLE ? [
  { value: 'all', label: 'Semua status' }, { value: 'paid', label: 'Lunas' }, { value: 'due', label: 'Belum bayar' },
  { value: 'late', label: 'Telat' }, { value: 'empty', label: 'Kosong' }, { value: 'repair', label: 'Perbaikan' },
] : [{ value: 'all', label: 'Semua status' }, { value: 'none', label: 'Terisi' }, { value: 'empty', label: 'Kosong' }];

const stateOf = (r: Room): PayState | { kind: 'empty' } => (r.current_tenant ? samplePayState(r.id) : { kind: 'empty' });

export function RoomBoard({ tabs, nav, propertyId, rooms, phones, initialFilter, initialFloor, initialRoom }: {
  tabs: ReactNode;
  nav: ReactNode;
  propertyId: string;
  rooms: Room[];
  phones: Record<string, string>;
  initialFilter?: string;
  initialFloor?: string;
  initialRoom?: string;
}) {
  const [floor, setFloor] = useState<string>(initialFloor ?? 'all');
  const [filter, setFilter] = useState<Filter>(FILTERS.some((f) => f.value === initialFilter) ? (initialFilter as Filter) : 'all');
  const [selectedId, setSelectedId] = useState<string | null>(rooms.some((r) => r.id === initialRoom) ? initialRoom! : null);
  const groups = useMemo(() => groupByFloor(rooms), [rooms]);

  const shown = groups
    .filter((g) => floor === 'all' || g.label === floor)
    .map((g) => ({ ...g, rooms: g.rooms.filter((r) => filter === 'all' || stateOf(r).kind === filter) }))
    .filter((g) => g.rooms.length);

  return (
    <>
      <div className="rooms-page">
        {tabs}
        <div className="rooms-head">
          <div className="ap-page-head rooms-head__title">
            <h1 className="ap-page-title">Kamar</h1>
            <span className="cap rooms-head__lead">Denah kamar per lantai · klik kamar untuk detail</span>
            {nav}
          </div>
          <div className="rooms-head__actions">
            <SelectField variant="pill" label="Filter lantai" value={floor} onChange={(e) => setFloor(e.target.value)}>
              <option value="all">Semua lantai</option>
              {groups.map((g) => <option key={g.label} value={g.label}>{g.label}</option>)}
            </SelectField>
            <SelectField variant="pill" label="Filter status" value={filter} onChange={(e) => setFilter(e.target.value as Filter)}>
              {FILTERS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
            </SelectField>
            <ButtonLink href={`${routes.newRooms}?property=${propertyId}`}><PlusIcon />Tambah kamar</ButtonLink>
          </div>
        </div>

        <Card as="section" className="rooms-card" aria-label="Denah kamar">
          <RoomLegend rooms={rooms} />

          {rooms.length === 0 && (
            <EmptyState icon={<DoorIcon />} title="Belum ada kamar" text="Tambahkan kamar untuk mulai mencatat penghuni."
              action={<ButtonLink href={`${routes.newRooms}?property=${propertyId}`} variant="dashed" size="sm"><PlusIcon />Tambah kamar</ButtonLink>} />
          )}
          {rooms.length > 0 && shown.length === 0 && (
            <EmptyState size="sm" icon={<DoorIcon />} title="Tidak ada kamar" text="Tidak ada kamar yang cocok dengan filter ini." />
          )}

          <FloorSections groups={shown} selectedId={selectedId} onSelect={setSelectedId} propertyId={propertyId} order={typeOrder(rooms)} />
          <div className="rooms-foot">
            <TypeLegend rooms={rooms} />
            <p className="cap">Klik kamar untuk membuka detail di panel samping.</p>
          </div>
        </Card>
      </div>

      <RoomDock rooms={rooms} propertyId={propertyId} phones={phones} selectedId={selectedId} onClose={() => setSelectedId(null)} />
    </>
  );
}

function RoomLegend({ rooms }: { rooms: Room[] }) {
  const counts = rooms.reduce<Record<string, number>>((c, r) => ({ ...c, [stateOf(r).kind]: (c[stateOf(r).kind] ?? 0) + 1 }), {});
  return (
    <div className="rooms-legend">
            {SAMPLE ? <>
              <Chip><StatusDot status="paid" />Lunas {counts.paid ?? 0}</Chip>
              <Chip><StatusDot status="due" />Belum {counts.due ?? 0}</Chip>
              <Chip><StatusDot status="late" />Telat {counts.late ?? 0}</Chip>
            </> : <Chip><StatusDot status="paid" />Terisi {counts.none ?? 0}</Chip>}
            <Chip><StatusDot status="empty" />Kosong {counts.empty ?? 0}</Chip>
            {SAMPLE && <Chip><StatusDot status="repair" />Perbaikan {counts.repair ?? 0}</Chip>}
            <SampleBadge title="Status bayar & perbaikan belum punya API; ini contoh." />
    </div>
  );
}

function FloorSections({ groups, selectedId, onSelect, propertyId, order = typeOrder(groups.flatMap((g) => g.rooms)) }: {
  groups: FloorGroup[]; selectedId: string | null; onSelect: (id: string) => void; propertyId: string; order?: string[];
}) {
  return (
    <>
          {groups.map((g) => {
            const occupied = g.rooms.filter((r) => r.current_tenant).length;
            return (
              <section key={g.label} className="rooms-floor" aria-label={g.label}>
                <div className="rooms-floor__head">
                  <h2 className="h2">{g.label}</h2>
                  <Tag>{occupied} / {g.rooms.length} terisi</Tag>
                  <DeleteFloor propertyId={propertyId} label={g.label} rooms={g.rooms} />
                </div>
                <div className="rooms-grid">
                  {g.rooms.map((r) => <RoomCell key={r.id} room={r} order={order} selected={r.id === selectedId} onSelect={() => onSelect(r.id)} />)}
                </div>
              </section>
            );
          })}
    </>
  );
}

/** "Hapus lantai": blocked while anyone lives on the floor, otherwise confirms and deletes every room on it. */
function DeleteFloor({ propertyId, label, rooms }: { propertyId: string; label: string; rooms: Room[] }) {
  const toast = useToast();
  const confirm = useConfirm();
  const [pending, start] = useTransition();
  const occupied = rooms.filter((r) => r.current_tenant);
  return (
    <IconButton label={`Hapus ${label.toLowerCase()}`} variant="subtle" className="rooms-floor__del" disabled={pending}
      onClick={async () => {
        if (occupied.length) {
          toast({ tone: 'warning', title: `${label} masih dihuni`,
            message: `Kamar ${occupied.map((r) => r.number).join(', ')} masih ada penyewanya. Check-out atau pindahkan penyewa dulu.` });
          return;
        }
        const ok = await confirm({ title: `Hapus ${label.toLowerCase()}?`, confirmLabel: `Hapus ${rooms.length} kamar`,
          message: `Kamar ${rooms.map((r) => r.number).join(', ')} akan dihapus. Tindakan ini tidak bisa dibatalkan.` });
        if (!ok) return;
        start(async () => {
          const r = await deleteRoomsAction(propertyId, rooms.map((x) => x.id));
          toast(r?.ok
            ? { tone: 'success', title: `${label} dihapus`, message: `${rooms.length} kamar sudah dihapus.` }
            : { tone: 'danger', title: `${label} belum terhapus semua`, message: r?.message ?? 'Coba lagi.' });
        });
      }}>
      <TrashIcon />
    </IconButton>
  );
}

/** Beranda's card lives inside the page column; send its panel to the shell's side area so a pinned panel sits beside the page. */
/** Right panel for the selected room: details when occupied, check-in form when empty. */
function RoomDock({ rooms, propertyId, phones, selectedId, onClose }: {
  rooms: Room[]; propertyId: string; phones: Record<string, string>; selectedId: string | null; onClose: () => void;
}) {
  const selected = rooms.find((r) => r.id === selectedId) ?? null;
  return (
      <SideDock label="Detail kamar" open={!!selected}>
        {selected && (
          <RoomPanel key={selected.id} room={selected} rooms={rooms} propertyId={propertyId} phone={phones[selected.current_tenant?.tenant_id ?? '']}
            onClose={onClose} />
        )}
      </SideDock>
  );
}

/** Beranda "Denah kamar": the Kamar floor plan in a card; clicking a room opens the same side panel. */
/** Beranda: compact read-only floor plan; a room or floor opens the Kamar page focused on it. */
export function RoomPlanCard({ propertyId, rooms }: { propertyId: string; rooms: Room[] }) {
  const groups = useMemo(() => groupByFloor(rooms), [rooms]);
  const href = `${routes.rooms}?property=${propertyId}`;
  const occupied = rooms.filter((r) => r.current_tenant).length;
  const order = typeOrder(rooms);
  return (
    <Card as="section" className="rooms-card" aria-labelledby="plan-title">
      <div className="block__head">
        <div><h2 id="plan-title" className="h2">Denah kamar</h2><span className="cap">{occupied} dari {rooms.length} kamar terisi · klik kamar atau lantai untuk detail</span></div>
        {rooms.length > 0 && <ButtonLink href={href} variant="soft" size="sm">Buka Kamar<ChevronRightIcon width={16} height={16} /></ButtonLink>}
      </div>
      {rooms.length === 0 ? (
        <EmptyState size="sm" icon={<DoorIcon />} title="Belum ada kamar" text="Tambahkan kamar untuk melihat denah per lantai."
          action={<ButtonLink href={`${routes.newRooms}?property=${propertyId}`} size="sm"><PlusIcon />Tambah kamar</ButtonLink>} />
      ) : (
        <>
          <div className="bplan">
            {groups.map((g) => {
              const occ = g.rooms.filter((r) => r.current_tenant).length;
              return (
                <div key={g.label} className="bplan__row">
                  <Link href={`${href}&floor=${encodeURIComponent(g.label)}`} className="bplan__floor">
                    <b>{g.label}</b><span className="cap">{occ}/{g.rooms.length} terisi</span>
                    <span className="bplan__bar"><i style={{ width: `${(occ / g.rooms.length) * 100}%` }} /></span>
                  </Link>
                  <div className="bplan__cells">
                    {g.rooms.map((r) => {
                      const k = stateOf(r).kind;
                      const t = r.current_tenant;
                      return (
                        <Link key={r.id} href={`${href}&room=${r.id}`} className={cn('rm bplan__cell', `rm--${k}`)}
                          title={`Kamar ${r.number} · ${t ? t.name : 'Kosong'} · ${r.room_type.name}`}>
                          <span className="bplan__top"><b>{r.number}</b><TypeIcon room={r} order={order} /></span>
                          <span className="bplan__who">{t ? t.name.split(' ')[0] : 'Kosong'}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="bplan__key">
            <span><i className="bplan__sw rm--none" />Terisi</span>
            <span><i className="bplan__sw rm--empty" />Kosong</span>
            {SAMPLE && <span><i className="bplan__sw rm--late" />Telat</span>}
          </div>
          <div className="rooms-foot"><TypeLegend rooms={rooms} /></div>
        </>
      )}
    </Card>
  );
}

const TYPE_ICONS: Record<TypeIconKind, (p: { width?: number; height?: number }) => ReactNode> = {
  ac: SnowflakeIcon, star: StarIcon, bath: BathIcon, bed: BedIcon, door: DoorIcon, user: UserIcon, users: UsersIcon, spark: SparkIcon,
};
// ponytail: chosen icons live in this browser only; room types have no icon field in the API yet (BACKEND-GAPS.md).
const NO_ICONS: Record<string, TypeIconKind> = {};
const useTypeIcons = () => useLocalStore('ap_room_type_icons', NO_ICONS);

/** Bottom legend: icon + type name; the cog opens icon settings for every type. */
function TypeLegend({ rooms }: { rooms: Room[] }) {
  const [icons, setIcons] = useTypeIcons();
  const [open, setOpen] = useState(false);
  const order = typeOrder(rooms);
  const types = order.map((id) => rooms.find((r) => r.room_type.id === id)!);
  const choose = (id: string, key: TypeIconKind | null) => {
    const next = { ...icons };
    if (key) next[id] = key; else delete next[id];
    setIcons(next);
  };
  return (
    <div className="tlegend" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
      onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <span className="cap">Tipe:</span>
      {types.map((r) => <span key={r.room_type.id} className="tlegend__item"><TypeIcon room={r} order={order} />{r.room_type.name}</span>)}
      <IconButton label="Atur ikon tipe kamar" variant="subtle" aria-expanded={open} onClick={() => setOpen(!open)}><SettingsIcon /></IconButton>
      {open && (
        <div className="tlegend__pop" role="dialog" aria-label="Atur ikon tipe kamar">
          <div className="row row--between"><b>Ikon tipe kamar</b><span className="cap">Tampil di kamar yang terisi</span></div>
          {types.map((r) => {
            const current = icons[r.room_type.id] ?? typeIconKind(r.room_type.name);
            return (
              <div key={r.room_type.id} className="tlegend__type">
                <div className="row row--between">
                  <span className="tlegend__item"><TypeIcon room={r} order={order} /><b>{r.room_type.name}</b></span>
                  {icons[r.room_type.id] && <button type="button" className="ap-link-btn" onClick={() => choose(r.room_type.id, null)}>Otomatis</button>}
                </div>
                <div className="tlegend__opts" role="radiogroup" aria-label={`Ikon untuk ${r.room_type.name}`}>
                  {TYPE_ICON_CHOICES.map(({ key, label }) => {
                    const Glyph = TYPE_ICONS[key];
                    return (
                      <button key={key} type="button" role="radio" aria-checked={current === key} title={label} aria-label={label}
                        className={cn('tlegend__opt', current === key && 'is-on')} onClick={() => choose(r.room_type.id, key)}>
                        <Glyph width={18} height={18} />
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
          <span className="cap">Ikon disimpan di perangkat ini.</span>
        </div>
      )}
    </div>
  );
}

/** Type order per board, so each type keeps one colour across floors. */
const typeOrder = (rooms: Room[]) => [...new Set(rooms.map((r) => r.room_type.id))];

function TypeIcon({ room, order }: { room: Room; order: string[] }) {
  const [icons] = useTypeIcons();
  const Glyph = TYPE_ICONS[icons[room.room_type.id] ?? typeIconKind(room.room_type.name)];
  const color = ROOM_TYPE_COLORS[Math.max(0, order.indexOf(room.room_type.id)) % ROOM_TYPE_COLORS.length];
  return <i className="rm__type" style={{ color }} title={`Tipe ${room.room_type.name}`}><Glyph width={14} height={14} /></i>;
}

/** Occupied rooms show the type as an icon; empty rooms spell the type name out. */
function RoomCell({ room, selected, onSelect, order }: { room: Room; selected: boolean; onSelect: () => void; order: string[] }) {
  const s = stateOf(room);
  const tenant = room.current_tenant;
  const color = ROOM_TYPE_COLORS[Math.max(0, order.indexOf(room.room_type.id)) % ROOM_TYPE_COLORS.length];
  return (
    <button type="button" className={cn('rm', `rm--${s.kind}`, selected && 'rm--sel')} onClick={onSelect} aria-pressed={selected}
      aria-label={`Kamar ${room.number}, tipe ${room.room_type.name}`}>
      {room.number}
      {s.kind !== 'empty' && (
        <>
          {tenant && <span className="rm__corner"><em className="rm__who" title={`Penghuni: ${tenant.name}`}>{initials(tenant.name)}</em></span>}
          <span className="rm__typeAt"><TypeIcon room={room} order={order} /></span>
        </>
      )}
      <span>
        {s.kind === 'empty' && 'Kosong'}
        {s.kind === 'none' && 'Terisi'}
        {s.kind === 'paid' && <><StatusDot status="paid" />Lunas</>}
        {s.kind === 'due' && <><StatusDot status="due" />Belum</>}
        {s.kind === 'late' && `Telat ${s.days} hr`}
        {s.kind === 'repair' && 'Perbaikan'}
      </span>
      {s.kind === 'empty' && <b className="rm__tname" style={{ color, background: `${color}14` }}>{room.room_type.name}</b>}
    </button>
  );
}

export function RoomPanel({ room, rooms, propertyId, phone, onClose }: { room: Room; rooms: Room[]; propertyId: string; phone?: string; onClose: () => void }) {
  const s = stateOf(room);
  const tenant = room.current_tenant;
  const [editing, setEditing] = useState(false);
  if (editing) return <EditRoomForm room={room} rooms={rooms} propertyId={propertyId} onDone={() => setEditing(false)} onClose={onClose} />;
  return (
    <>
      <DockHead onClose={onClose} title={
        tenant ? <><span className="cap rooms-panel__type">{room.room_type.name}</span>Kamar {room.number}</> : 'Kamar kosong'
      } />

      {tenant ? (
        <>
          {s.kind === 'late' && <Tag tone="danger">Telat {s.days} hari</Tag>}
          {s.kind === 'due' && <Chip tone="warning">Belum bayar</Chip>}
          {s.kind === 'paid' && <Chip tone="success">Lunas</Chip>}
          {s.kind === 'repair' && <Chip tone="primary">Perbaikan</Chip>}
          <div className="ap-tile rooms-panel__who">
            <Avatar name={tenant.name} />
            <div className="rooms-panel__whotext"><b>{tenant.name}</b>{phone && <div className="cap">WA {formatPhone(phone)}</div>}</div>
            <Link href={`${routes.tenants}/${tenant.tenant_id}`} className="ap-btn ap-btn--ghost ap-btn--sm">Profil</Link>
          </div>
          <div>
            <div className="kv"><span>Harga sewa</span><b>{formatRupiah(room.room_type.price)} / bln</b></div>
            <div className="kv"><span>Masuk sejak</span><b>{formatDate(tenant.check_in_date)}</b></div>
            {SAMPLE && <div className="kv"><span>Tagihan bulan ini <span className="sample-badge">Data contoh</span></span><b>{formatRupiah(room.room_type.price)}</b></div>}
          </div>
          <ButtonLink href={`${routes.bills}?property=${propertyId}&panel=pay`}>Catat bayar</ButtonLink>
          <div className="rooms-panel__pair">
            <Button variant="soft" onClick={() => setEditing(true)}>Edit kamar</Button>
            <ButtonLink variant="soft" href={`${routes.maintenance}?property=${propertyId}&panel=report`}>Tandai perbaikan</ButtonLink>
          </div>
        </>
      ) : (
        <>
          <div className="rp-empty">
            <span className="rp-empty__ico" aria-hidden="true"><DoorIcon /></span>
            <span className="cap">{floorOf(room.number) ? `Lantai ${floorOf(room.number)} · ` : ''}{room.room_type.name}</span>
            <b className="rp-empty__no">Kamar {room.number}</b>
            <Tag tone="danger">Kosong</Tag>
            <span className="cap">Belum ada penghuni. Isi kamar ini atau promosikan agar cepat terisi.</span>
          </div>
          <div className="ap-tile rooms-panel__price">
            <span className="cap">Harga</span><b>{formatRupiah(room.room_type.price)} / bln</b>
          </div>
          <ButtonLink href={`${routes.tenants}?property=${propertyId}&panel=new&room=${room.id}`}><UserCheckIcon />Isi kamar / tambah penyewa</ButtonLink>
          <div className="rooms-panel__pair">
            <SampleAction variant="soft" message="Menandai kamar dipesan segera hadir.">Tandai dipesan</SampleAction>
            <Button variant="soft" onClick={() => setEditing(true)}>Edit kamar</Button>
          </div>
        </>
      )}
    </>
  );
}


function EditRoomForm({ room, rooms, propertyId, onDone, onClose }: {
  room: Room; rooms: Room[]; propertyId: string; onDone: () => void; onClose: () => void;
}) {
  const toast = useToast();
  const confirm = useConfirm();
  const [state, setState] = useState<FormState>();
  const [pending, start] = useTransition();
  const types = [...new Map(rooms.map((r) => [r.room_type.id, r.room_type])).values()];

  return (
    <form className="stack" onSubmit={(e) => { e.preventDefault(); const form = new FormData(e.currentTarget); start(async () => {
      const r = await updateRoomAction(propertyId, room.id, { number: String(form.get('number')).trim(), room_type_id: String(form.get('room_type_id')) });
      setState(r);
      if (r?.ok) {
        toast({ tone: 'success', title: 'Kamar diperbarui', message: `Perubahan kamar ${form.get('number')} tersimpan.` });
        onDone();
      }
    }); }}>
      <DockHead title={`Edit kamar ${room.number}`} onClose={onClose} />
      <FormError state={state} />
      <TextField label="Nomor kamar" name="number" placeholder="mis. 101, 201A, atau B-02" required maxLength={20} defaultValue={room.number} error={state?.fields?.number} />
      <SelectField label="Tipe kamar" name="room_type_id" defaultValue={room.room_type_id} error={state?.fields?.room_type_id}>
        {types.map((t) => <option key={t.id} value={t.id}>{t.name} · {formatRupiah(t.price)} / bln</option>)}
      </SelectField>
      {room.current_tenant ? (
        <p className="cap">Kamar yang sedang dihuni tidak bisa dihapus. Check-out penyewa dulu.</p>
      ) : (
        <Button variant="danger" disabled={pending} onClick={async () => {
          const ok = await confirm({ title: `Hapus kamar ${room.number}?`, confirmLabel: 'Hapus kamar',
            message: 'Kamar ini hilang dari denah dan tidak dihitung lagi dalam kuota paket.' });
          if (!ok) return;
          start(async () => {
            const r = await deleteRoomAction(propertyId, room.id);
            setState(r);
            if (r?.ok) {
              toast({ tone: 'success', title: 'Kamar dihapus', message: `Kamar ${room.number} sudah dihapus.` });
              onClose();
            }
          });
        }}><TrashIcon />Hapus kamar</Button>
      )}
      <div className="dock__foot">
        <Button variant="soft" onClick={onDone} disabled={pending}>Batal</Button>
        <Button type="submit" loading={pending}>Simpan</Button>
      </div>
    </form>
  );
}
