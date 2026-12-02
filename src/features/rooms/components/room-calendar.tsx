'use client';

import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';

import { DockHead, SideDock } from '@/components/layout/app-shell';
import { DateField,
  Button, CalendarIcon, ChevronLeftIcon, ChevronRightIcon, Chip, ChoiceTiles, cn, IconButton, PageHead, PlusIcon, SampleBadge,
  SelectField, Tag, TextareaField, TextField,
  EmptyState, TrashIcon, useToast,
} from '@/components/ui';
import type { Room } from '@/domain/tenant';
import { todayJakarta } from '@/lib/format';
import { useLocalStore } from '@/lib/local-store';
import { sample } from '@/lib/sample';

import { groupByFloor, samplePayState } from '../room-view';
import { RoomPanel } from './room-board';

import './rooms.css';

const RANGES = [{ days: 7, label: '1 minggu' }, { days: 14, label: '2 minggu' }, { days: 28, label: '1 bulan' }];
const WD = ['MIN', 'SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB'];
const isWeekend = (d: string) => [0, 6].includes(dayOf(d).getUTCDay());
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

const addDays = (ymd: string, n: number) => {
  const d = new Date(`${ymd}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const dayOf = (ymd: string) => new Date(`${ymd}T00:00:00Z`);

// ponytail: only current stays are real (rooms API); bookings, move-outs and repairs need a schedule API (BACKEND-GAPS.md).
const SAMPLE_AGENDA = sample([
  { day: 2, title: 'Masuk', sub: 'Penyewa baru · deposit lunas', tag: 'Masuk' },
  { day: 2, title: 'Keluar', sub: 'Cek kondisi · deposit Rp 1,25 jt', tag: 'Keluar' },
  { day: 3, title: 'Perbaikan', sub: 'AC · teknisi', tag: 'Servis' },
  { day: 5, title: 'Masuk', sub: 'Kontrak belum ditandatangani', tag: 'Cek' },
]);

type ScheduleKind = 'in' | 'out' | 'fix' | 'clean' | 'other';
type Schedule = { id: string; roomId: string; kind: ScheduleKind; from: string; to: string; who: string; note: string };
const KIND: Record<ScheduleKind, { label: string; cls: string }> = {
  in: { label: 'Masuk', cls: 'book' }, out: { label: 'Keluar', cls: 'late' }, fix: { label: 'Perbaikan', cls: 'fix' },
  clean: { label: 'Bersih-bersih', cls: 'fix' }, other: { label: 'Lainnya', cls: 'fix' },
};
// ponytail: schedules live in this browser until a schedule API exists (BACKEND-GAPS.md).
const NO_SCHEDULES: Schedule[] = [];
const useSchedules = () => useLocalStore('ap_room_schedules', NO_SCHEDULES);

export function RoomCalendar({ tabs, nav, rooms, propertyId, phones }: {
  tabs: ReactNode; nav: ReactNode; rooms: Room[]; propertyId: string; phones: Record<string, string>;
}) {
  const today = todayJakarta();
  const [start, setStart] = useState(today);
  const [range, setRange] = useState(14);
  // undefined = default (agenda shown on wide screens only), null = closed.
  const [panel, setPanel] = useState<'agenda' | 'new' | { roomId: string } | null>();
  const floors = useMemo(() => groupByFloor(rooms), [rooms]);
  const [floor, setFloor] = useState(floors[floors.length - 1]?.label);
  const rows = floors.find((f) => f.label === floor)?.rooms ?? [];
  const days = Array.from({ length: range }, (_, i) => addDays(start, i));
  const end = days[days.length - 1];
  const [schedules, setSchedules] = useSchedules();
  const [focusId, setFocusId] = useState<string | null>(null);
  /** Agenda click: show the room's floor and the schedule's dates, then scroll to and flash its bar. */
  const focus = (x: Schedule) => {
    const room = rooms.find((r) => r.id === x.roomId);
    const f = floors.find((g) => g.rooms.some((r) => r.id === room?.id));
    if (f) setFloor(f.label);
    if (x.from < start || x.from > end) setStart(x.from);
    setFocusId(x.id);
  };
  useEffect(() => {
    if (!focusId) return;
    document.getElementById(`sched-${focusId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
    const t = setTimeout(() => setFocusId(null), 2400);
    return () => clearTimeout(t);
  }, [focusId]);
  /** Consecutive weekend days as one column span ("a / b"), so Sat+Sun read as one block. */
  const weekendRuns = days.reduce<[number, number][]>((runs, d, i) => {
    if (!isWeekend(d)) return runs;
    const last = runs.at(-1);
    if (last && last[1] === i) last[1] = i + 1; else runs.push([i, i + 1]);
    return runs;
  }, []);
  const roomIds = new Set(rooms.map((r) => r.id));
  const mine = schedules.filter((x) => roomIds.has(x.roomId));
  const upcoming = mine.filter((x) => x.to >= today && x.from <= addDays(today, 7)).sort((a, b) => a.from.localeCompare(b.from));
  /** Parts of [from, to] not covered by any block (all inclusive dates), so base bars don't hide under schedules. */
  const gaps = (from: string, to: string, blocks: Schedule[]) => {
    let parts: [string, string][] = [[from, to]];
    for (const b of blocks) {
      parts = parts.flatMap(([a, z]): [string, string][] => {
        if (b.to < a || b.from > z) return [[a, z]];
        const out: [string, string][] = [];
        if (b.from > a) out.push([a, addDays(b.from, -1)]);
        if (b.to < z) out.push([addDays(b.to, 1), z]);
        return out;
      });
    }
    return parts;
  };
  /** Grid columns for an inclusive date span, clipped to the visible range; null when outside it. */
  const span = (from: string, to: string) => {
    if (to < start || from > end) return null;
    const a = days.indexOf(from < start ? start : from) + 2;
    const b = days.indexOf(to > end ? end : to) + 3;
    return `${a} / ${b}`;
  };

  return (
    <>
      <div className="dash">
        {tabs}
        <PageHead title="Kamar" lead="Jadwal masuk, keluar & perbaikan per kamar" tabs={nav}
          actions={<>
            <IconButton label="Sebelumnya" onClick={() => setStart(addDays(start, -range))}><ChevronLeftIcon /></IconButton>
            <Button variant={start === today ? 'dark' : 'ghost'} onClick={() => setStart(today)}>Hari ini</Button>
            <IconButton label="Berikutnya" onClick={() => setStart(addDays(start, range))}><ChevronRightIcon /></IconButton>
            <SelectField variant="pill" label="Rentang" value={String(range)} onChange={(e) => setRange(Number(e.target.value))}>
              {RANGES.map((r) => <option key={r.days} value={r.days}>{r.label}</option>)}
            </SelectField>
            <Button onClick={() => setPanel('new')}><PlusIcon />Jadwal</Button>
          </>} />

        <section className="ap-card stack" aria-label="Kalender kamar">
          <div className="row row--between">
            <div className="ftabs">
              {floors.map((f) => {
                const occ = f.rooms.filter((r) => r.current_tenant).length;
                return (
                  <button key={f.label} type="button" className={cn('ftab', f.label === floor && 'on')} aria-pressed={f.label === floor} onClick={() => setFloor(f.label)}>
                    <span className="ftop"><b>{f.label}</b><span className="cap">{occ}/{f.rooms.length} terisi</span></span>
                    <span className="fbar"><i style={{ width: `${(occ / f.rooms.length) * 100}%` }} /></span>
                  </button>
                );
              })}
            </div>
            <Tag>{fmt(start)} – {fmt(end)}</Tag>
          </div>

          <div className="tbl">
            <div className="cal" style={{ '--days': range } as CSSProperties}>
              <div className="cal__r cal__r--head">
                <span />
                {weekendRuns.map(([a, b]) => <i key={a} className="cal__weHead" style={{ gridColumn: `${a + 2} / ${b + 2}` }} aria-hidden="true" />)}
                {days.map((d, i) => (
                  <span key={d} className={cn(d === today && 'cal__today', isWeekend(d) && 'cal__we')} style={{ gridColumn: i + 2, gridRow: 1 }}>{WD[dayOf(d).getUTCDay()]}<br /><b>{dayOf(d).getUTCDate()}</b></span>
                ))}
              </div>
              {rows.map((r) => {
                const t = r.current_tenant;
                const s = samplePayState(r.id);
                const blocks = mine.filter((x) => x.roomId === r.id && x.to >= start && x.from <= end).sort((a, b) => a.from.localeCompare(b.from));
                // Overlapping schedules stack in lanes (greedy: first lane free by the start date).
                const laneEnds: string[] = [];
                const lane = new Map(blocks.map((x) => {
                  const i = laneEnds.findIndex((e) => e < x.from);
                  const at = i === -1 ? laneEnds.length : i;
                  laneEnds[at] = x.to;
                  return [x.id, at + 1];
                }));
                const lanes = Math.max(1, laneEnds.length);
                const vacant = gaps(start, t ? addDays(t.check_in_date, -1) : end, blocks);
                const stay = t ? gaps(t.check_in_date < start ? start : t.check_in_date, end, blocks) : [];
                return (
                  <div key={r.id} className="cal__r" style={{ '--lanes': lanes } as CSSProperties}>
                    <span className="cal__n">{r.number}</span>
                    {weekendRuns.map(([a, b]) => <i key={a} className="cal__weCol" style={{ gridColumn: `${a + 2} / ${b + 2}` }} aria-hidden="true" />)}
                    {days.includes(today) && <i className="cal__now" style={{ gridColumn: days.indexOf(today) + 2 }} aria-hidden="true" />}
                    {vacant.map(([a, z]) => {
                      const g = span(a, z);
                      return g && <div key={`v${a}`} className="cal__b out" style={{ gridColumn: g }}>Kosong</div>;
                    })}
                    {t && stay.map(([a, z]) => {
                      const g = span(a, z);
                      return g && (
                        <button key={`s${a}`} type="button" className={cn('cal__b cal__b--btn', s.kind === 'late' ? 'late' : 'occ')} style={{ gridColumn: g }}
                          title={`${t.name} · sejak ${t.check_in_date} · klik untuk lihat profil`} onClick={() => setPanel({ roomId: r.id })}>
                          {t.name}
                        </button>
                      );
                    })}
                    {blocks.map((x) => {
                      const g = span(x.from, x.to);
                      return g && (
                        <div key={x.id} id={`sched-${x.id}`} className={cn('cal__b cal__b--sched', KIND[x.kind].cls, focusId === x.id && 'is-focus')} style={{ gridColumn: g, gridRow: lane.get(x.id) }}
                          title={`${KIND[x.kind].label} · ${fmt(x.from)}–${fmt(x.to)}${x.note ? ` · ${x.note}` : ''}`}>
                          {x.who || KIND[x.kind].label} · {fmt(x.from)}{x.to !== x.from && `–${fmt(x.to)}`}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
          <div className="row">
            <Chip><i className="sw occ" />Ditempati</Chip>
            <Chip><i className="sw late" />Telat</Chip>
            <Chip><i className="sw book" />Dipesan</Chip>
            <Chip><i className="sw fix" />Perbaikan / bersih</Chip>
            <Chip><i className="sw out" />Kosong / keluar</Chip>
            <Chip><i className="sw we" />Akhir pekan</Chip>
            <Chip><i className="sw now" />Hari ini</Chip>
            <SampleBadge title="Penghuni & tanggal masuk asli; status telat, pesanan, dan perbaikan masih contoh." />
          </div>
        </section>
      </div>

      <SideDock label="Jadwal kamar" open={panel === undefined ? null : panel !== null}>
        {panel && typeof panel === 'object' ? (() => {
          const room = rooms.find((r) => r.id === panel.roomId);
          return room && <RoomPanel key={room.id} room={room} rooms={rooms} propertyId={propertyId}
            phone={room.current_tenant ? phones[room.current_tenant.tenant_id] : undefined} onClose={() => setPanel('agenda')} />;
        })() : panel === 'new' ? (
          <NewSchedule rooms={rooms} onBack={() => setPanel('agenda')} onClose={() => setPanel(null)}
            onSave={(x) => { setSchedules([...schedules, x]); setPanel('agenda'); }} />
        ) : (
          <>
            <DockHead title="7 hari ke depan" onClose={() => setPanel(null)} />
            <div>
              {upcoming.map((x) => (
                <div key={x.id} className="ev ev--btn" role="button" tabIndex={0} title="Lihat di kalender"
                  onClick={() => focus(x)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), focus(x))}>
                  <div className="dt">{MONTHS[dayOf(x.from).getUTCMonth()].toUpperCase()}<b>{dayOf(x.from).getUTCDate()}</b></div>
                  <div><b>{KIND[x.kind].label} · Kamar {rooms.find((r) => r.id === x.roomId)?.number}</b><div className="cap">{[x.who, x.note].filter(Boolean).join(' · ') || `sampai ${fmt(x.to)}`}</div></div>
                  <IconButton label="Hapus jadwal" variant="subtle" onClick={(e) => { e.stopPropagation(); setSchedules(schedules.filter((y) => y.id !== x.id)); }}><TrashIcon /></IconButton>
                </div>
              ))}
              {SAMPLE_AGENDA.length + upcoming.length === 0 && <EmptyState size="sm" tone="success" icon={<CalendarIcon />} title="Minggu ini tenang"
                text="Belum ada jadwal masuk, keluar, atau perbaikan 7 hari ke depan." />}
              {SAMPLE_AGENDA.map((e, i) => {
                const d = dayOf(addDays(today, e.day));
                return (
                  <div key={i} className="ev">
                    <div className="dt">{MONTHS[d.getUTCMonth()].toUpperCase()}<b>{d.getUTCDate()}</b></div>
                    <div><b>{e.title}</b><div className="cap">{e.sub}</div></div>
                    <Tag>{e.tag}</Tag>
                  </div>
                );
              })}
            </div>
            <div className="cal__key" aria-label="Arti warna">
              <span><i className="sw occ" />Penghuni saat ini</span>
              <span><i className="sw book" />Akan masuk</span>
              <span><i className="sw late" />Akan keluar / telat</span>
              <span><i className="sw fix" />Perbaikan</span>
            </div>
            <Button variant="dark" onClick={() => setPanel('new')}><CalendarIcon />Jadwal baru</Button>
          </>
        )}
      </SideDock>
    </>
  );
}

const fmt = (ymd: string) => `${dayOf(ymd).getUTCDate()} ${MONTHS[dayOf(ymd).getUTCMonth()]}`;

function NewSchedule({ rooms, onBack, onClose, onSave }: { rooms: Room[]; onBack: () => void; onClose: () => void; onSave: (s: Schedule) => void }) {
  const toast = useToast();
  const [kind, setKind] = useState<ScheduleKind>('fix');
  const [roomId, setRoomId] = useState(rooms.find((r) => !r.current_tenant)?.id ?? rooms[0]?.id ?? '');
  const [from, setFrom] = useState(todayJakarta());
  const [to, setTo] = useState('');
  const [who, setWho] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string>();
  const save = () => {
    const until = to || from;
    if (until < from) { setError('Tanggal selesai tidak boleh sebelum tanggal mulai.'); return; }
    onSave({ id: `${Date.now()}`, roomId, kind, from, to: until, who: who.trim(), note: note.trim() });
    toast({ tone: 'success', title: 'Jadwal disimpan', message: `${KIND[kind].label} kamar ${rooms.find((r) => r.id === roomId)?.number} tampil di kalender.` });
  };
  return (
    <>
      <DockHead title="Jadwal baru" onClose={onClose} before={<IconButton label="Kembali" variant="soft" onClick={onBack}><ChevronLeftIcon /></IconButton>} />
      <ChoiceTiles legend="Jenis jadwal" name="kind" value={kind} onChange={(v) => setKind(v as ScheduleKind)}
        options={[{ value: 'in', label: 'Masuk' }, { value: 'out', label: 'Keluar' }, { value: 'fix', label: 'Perbaikan' }, { value: 'clean', label: 'Bersih-bersih' }, { value: 'other', label: 'Lainnya' }]} />
      <SelectField label="Kamar" value={roomId} onChange={(e) => setRoomId(e.target.value)}>
        {rooms.map((r) => <option key={r.id} value={r.id}>{r.number}{r.current_tenant ? ` · ${r.current_tenant.name}` : ' · Kosong'}</option>)}
      </SelectField>
      <div className="grid2">
        <DateField label="Mulai" value={from} onChange={(e) => { setFrom(e.target.value); setError(undefined); }} />
        <DateField label="Selesai" value={to} min={from} placeholder="Sehari saja" error={error} onChange={(e) => { setTo(e.target.value); setError(undefined); }} />
      </div>
      <TextField label={kind === 'in' || kind === 'out' ? 'Penyewa' : 'Judul / PIC'} value={who} onChange={(e) => setWho(e.target.value)}
        placeholder={kind === 'in' || kind === 'out' ? 'mis. Tono Wijaya' : 'mis. Servis AC · Pak Joko'} />
      <TextareaField label="Catatan" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="mis. teknisi datang jam 10.00" />
      <span className="cap">Jadwal disimpan di perangkat ini dulu, belum tersinkron ke akun.</span>
      <div className="dock__foot">
        <Button variant="soft" onClick={onBack}>Batal</Button>
        <Button variant="dark" onClick={save}>Simpan jadwal</Button>
      </div>
    </>
  );
}
