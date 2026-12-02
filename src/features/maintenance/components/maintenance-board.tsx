'use client';

import { useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';

import { DockHead, SideDock } from '@/components/layout/app-shell';
import {
  AlertTriangleIcon, Avatar, Button, CheckCircle2Icon, Checkbox, Chip, ChoiceTiles, ClockIcon, cn, ImageIcon, MoneyInput, PageHead, PlusIcon,
  SampleAction, SampleBadge, SelectField, StatCard, StatusDot, Tag, TextareaField, TextField, ToggleRow, UploadIcon, WalletIcon, WrenchIcon,
} from '@/components/ui';

import { SAMPLE } from '@/lib/sample';

import './maintenance.css';

type Ticket = { id: string; title: string; where: string; meta: string; urgent?: boolean; who?: string; photos?: number; cost?: string };
type Column = { key: string; title: string; dot: 'late' | 'due' | 'repair' | 'empty' | 'paid'; tickets: Ticket[] };

// ponytail: no maintenance API yet (BACKEND-GAPS.md); design L13 sample board.
const SAMPLE_BOARD: Column[] = [
  { key: 'reported', title: 'Dilaporkan', dot: 'late', tickets: [
    { id: 't1', title: 'Keran bocor', where: 'Kamar 102 · dari penyewa', meta: '3 jam', urgent: true, photos: 2 },
    { id: 't2', title: 'Lampu tangga mati', where: 'Area umum · dari pengelola', meta: '1 hari' },
    { id: 't3', title: 'Engsel lemari lepas', where: 'Kamar 209 · dari penyewa', meta: '2 hari' },
  ] },
  { key: 'scheduled', title: 'Dijadwalkan', dot: 'due', tickets: [
    { id: 't4', title: 'Saluran kamar mandi mampet', where: 'Kamar 108 · teknisi Pak Joko · 09.00', meta: '10 Nov' },
    { id: 't5', title: 'Servis AC rutin', where: 'Kamar 201, 202, 205 · CV Sejuk', meta: '12 Nov' },
  ] },
  { key: 'working', title: 'Dikerjakan', dot: 'repair', tickets: [
    { id: 't6', title: 'AC bocor & tidak dingin', where: 'Kamar 206 · kamar ditandai perbaikan', meta: 'target 9 Nov', urgent: true, who: 'Pak Joko' },
    { id: 't7', title: 'Keran wastafel bocor', where: 'Kamar 111', meta: 'target 8 Nov', who: 'Arif (penjaga)' },
  ] },
  { key: 'parts', title: 'Menunggu sparepart', dot: 'empty', tickets: [
    { id: 't8', title: 'Kipas angin mati', where: 'Kamar 112 · motor kipas dipesan', meta: 'tiba 12 Nov' },
  ] },
  { key: 'done', title: 'Selesai', dot: 'paid', tickets: [
    { id: 't9', title: 'Pintu macet', where: 'Kamar 104', meta: '', cost: 'Rp 150.000' },
    { id: 't10', title: 'Ganti kunci', where: 'Kamar 207', meta: '', cost: 'Rp 250.000' },
    { id: 't11', title: 'Pompa air', where: 'Area umum', meta: '', cost: 'Rp 450.000' },
  ] },
];

/** A new account starts with the same columns, all empty. */
const BOARD: Column[] = SAMPLE ? SAMPLE_BOARD : SAMPLE_BOARD.map((c) => ({ ...c, tickets: [] }));

/** Empty column copy: only "Dilaporkan" offers the action; later stages fill as tickets move along. */
const EMPTY_COPY: Record<string, { title: string; text: string }> = {
  reported: { title: 'Belum ada laporan', text: 'Catat kerusakan dari penyewa atau temuanmu sendiri.' },
  scheduled: { title: 'Belum ada jadwal', text: 'Laporan yang sudah dijadwalkan teknisi muncul di sini.' },
  working: { title: 'Belum ada yang dikerjakan', text: 'Perbaikan yang sedang berjalan muncul di sini.' },
  parts: { title: 'Tidak ada yang menunggu', text: 'Perbaikan yang menunggu sparepart muncul di sini.' },
  done: { title: 'Belum ada yang selesai', text: 'Perbaikan selesai dan biayanya tercatat di sini.' },
};

/** Mouse drag-to-scroll for the board (touch already swipes natively). A drag over 6px swallows the click it ends on. */
function useDragScroll() {
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft, moved: false };
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) < 6) return;
    if (!d.moved) { d.moved = true; e.currentTarget.setPointerCapture(e.pointerId); e.currentTarget.classList.add('is-dragging'); }
    e.currentTarget.scrollLeft = d.left - dx;
  };
  const end = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    e.currentTarget.classList.remove('is-dragging');
    if (!d?.moved) return;
    const el = e.currentTarget;
    const swallow = (c: MouseEvent) => { c.stopPropagation(); c.preventDefault(); };
    el.addEventListener('click', swallow, { capture: true, once: true });
    setTimeout(() => el.removeEventListener('click', swallow, { capture: true }), 0);
  };
  return { onPointerDown, onPointerMove, onPointerUp: end, onPointerCancel: end };
}

type Panel = { kind: 'detail'; ticket: Ticket; column: Column } | { kind: 'report' } | null;

export function MaintenanceBoard({ tabs, propertyName, properties, roomNumbers, initialPanel }: {
  tabs: ReactNode; propertyName: string; properties: string[]; roomNumbers: string[]; initialPanel?: string;
}) {
  const dragScroll = useDragScroll();
  const [panel, setPanel] = useState<Panel>(initialPanel === 'report' ? { kind: 'report' } : null);
  const open = BOARD.filter((c) => c.key !== 'done').flatMap((c) => c.tickets);
  const selectedId = panel?.kind === 'detail' ? panel.ticket.id : null;

  return (
    <>
      <div className="dash">
        {tabs}
        <PageHead tag={propertyName} title="Perbaikan"
          actions={<Button onClick={() => setPanel({ kind: 'report' })}><PlusIcon />Laporkan kerusakan</Button>} />

        <div className="stats">
          <StatCard label="Terbuka" icon={<AlertTriangleIcon />} sample>
            <span className="big">{open.length}</span><Tag>{open.filter((t) => t.urgent).length} mendesak</Tag>
          </StatCard>
          <StatCard label="Dikerjakan" icon={<WrenchIcon />}>
            <span className="big">{BOARD[2].tickets.length}</span><Chip>{BOARD[2].tickets.length} teknisi aktif</Chip>
          </StatCard>
          <StatCard label="Rata-rata selesai" icon={<ClockIcon />} empty={SAMPLE ? undefined : 'Belum ada perbaikan selesai'}>
            <span className="big">{SAMPLE ? '2,3' : '–'}<small> hari</small></span><Chip>{SAMPLE ? <><StatusDot status="paid" />lebih cepat 0,8</> : 'belum ada data'}</Chip>
          </StatCard>
          <StatCard label="Biaya bulan ini" icon={<WalletIcon />} empty={SAMPLE ? undefined : 'Belum ada biaya tercatat'}>
            <span className="big">{SAMPLE ? '1,1' : '0'}<small> jt</small></span><Chip>tercatat di Keuangan</Chip>
          </StatCard>
        </div>

        <div className="kboard" {...dragScroll}>
          {BOARD.map((c) => (
            <section key={c.key} className="kcol" aria-label={c.title}>
              <div className="khead"><StatusDot status={c.dot} /><h2 className="h2">{c.title}</h2><Tag>{c.tickets.length}</Tag></div>
              {c.tickets.map((t) => (
                <button key={t.id} type="button" className={cn('kcard', c.key === 'done' && 'kcard--done', selectedId === t.id && 'kcard--sel')}
                  onClick={() => setPanel({ kind: 'detail', ticket: t, column: c })}>
                  {c.key === 'done' ? (
                    <div className="row row--between"><b>{t.title}</b><CheckCircle2Icon /></div>
                  ) : (
                    <>
                      <div className="row row--between">{t.urgent ? <Tag tone="danger">Mendesak</Tag> : <Chip>Biasa</Chip>}<span className="cap">{t.meta}</span></div>
                      <b>{t.title}</b>
                    </>
                  )}
                  <span className="cap">{t.where}{t.cost && ` · ${t.cost} · tercatat`}</span>
                  {t.photos && <div className="kimg ap-hatch--light"><ImageIcon width={16} height={16} /> {t.photos} foto</div>}
                  {t.who && <span className="who"><Avatar name={t.who} size="sm" /><span className="cap">{t.who}</span></span>}
                </button>
              ))}
              {c.tickets.length === 0 ? (
                <div className="kempty">
                  <span className="kempty__ico" aria-hidden="true">{c.key === 'done' ? <CheckCircle2Icon /> : <WrenchIcon />}</span>
                  <b>{EMPTY_COPY[c.key]?.title ?? 'Belum ada'}</b>
                  <span className="cap">{EMPTY_COPY[c.key]?.text}</span>
                  {c.key === 'reported' && <Button size="sm" onClick={() => setPanel({ kind: 'report' })}><PlusIcon />Laporkan kerusakan</Button>}
                </div>
              ) : (
                <button type="button" className="kadd" onClick={() => setPanel({ kind: 'report' })}><PlusIcon width={16} height={16} />Tambah</button>
              )}
            </section>
          ))}
        </div>
      </div>

      <SideDock label="Detail perbaikan" open={!!panel}>
        {panel?.kind === 'detail' && <TicketDetail key={panel.ticket.id} ticket={panel.ticket} column={panel.column} onClose={() => setPanel(null)} />}
        {panel?.kind === 'report' && <ReportForm properties={properties} roomNumbers={roomNumbers} onClose={() => setPanel(null)} />}
      </SideDock>
    </>
  );
}

function TicketDetail({ ticket, column, onClose }: { ticket: Ticket; column: Column; onClose: () => void }) {
  const [cost, setCost] = useState(0);
  const done = column.key === 'done';
  const steps = ['Dilaporkan', 'Ditugaskan', 'Dikerjakan', 'Selesai'];
  const reached = Math.max(0, BOARD.findIndex((c) => c.key === column.key));
  return (
    <>
      <DockHead title={ticket.title} onClose={onClose} />
      <div className="row">
        {ticket.urgent ? <Tag tone="danger">Mendesak</Tag> : <Chip>Biasa</Chip>}
        <Chip><StatusDot status={column.dot} />{column.title}</Chip>
        <SampleBadge />
      </div>
      <span className="cap">{ticket.where}</span>
      <div>
        {steps.map((s, i) => (
          <div key={s} className="tl">
            <i className={i <= Math.min(reached, 3) ? 'on' : undefined} />
            <div><b>{s}</b>{i === 0 && <div className="cap">{ticket.meta || 'Sudah tercatat'}</div>}{i === 1 && ticket.who && <div className="cap">{ticket.who}</div>}</div>
          </div>
        ))}
      </div>
      {!done && (
        <div className="ap-tile stack">
          <b>Tandai selesai</b>
          <MoneyInput label="Biaya" value={cost} onChange={setCost} />
          <button type="button" className="drop"><UploadIcon />Unggah nota</button>
          <Checkbox label="Catat sebagai pengeluaran" defaultChecked />
          <Checkbox label="Kabari penyewa via WA" defaultChecked />
        </div>
      )}
      {!done && <SampleAction variant="dark" block><CheckCircle2Icon />Selesai</SampleAction>}
    </>
  );
}

function ReportForm({ properties, roomNumbers, onClose }: { properties: string[]; roomNumbers: string[]; onClose: () => void }) {
  return (
    <>
      <DockHead title="Laporkan kerusakan" onClose={onClose} />
      <div className="grid2">
        <SelectField label="Properti">{properties.map((p) => <option key={p}>{p}</option>)}</SelectField>
        <SelectField label="Lokasi">
          {roomNumbers.map((n) => <option key={n}>Kamar {n}</option>)}
          <option>Area umum</option>
          <option>Dapur bersama</option>
        </SelectField>
      </div>
      <ChoiceTiles legend="Kategori" name="category" defaultValue="water"
        options={[{ value: 'water', label: 'Air & pipa' }, { value: 'power', label: 'Listrik' }, { value: 'ac', label: 'AC' },
          { value: 'furniture', label: 'Furnitur' }, { value: 'clean', label: 'Kebersihan' }, { value: 'other', label: 'Lainnya' }]} />
      <TextField label="Judul" placeholder="mis. Keran wastafel bocor" />
      <TextareaField label="Deskripsi" rows={3} placeholder="Jelaskan kerusakan, sejak kapan, dan apa yang sudah dicoba" />
      <ChoiceTiles legend="Urgensi" name="urgency" defaultValue="important"
        options={[{ value: 'normal', label: 'Biasa · < 7 hari' }, { value: 'important', label: 'Penting · < 3 hari' }, { value: 'urgent', label: 'Mendesak · hari ini' }]} />
      <button type="button" className="drop"><UploadIcon />Tambah foto (maks 4)</button>
      <SelectField label="Tugaskan ke"><option>Belum ditugaskan</option></SelectField>
      <ToggleRow title="Tandai kamar dalam perbaikan" description="Tampil di denah & kalender" />
      <ToggleRow title="Kabari penyewa via WA" description="Jadwal kunjungan teknisi" defaultChecked />
      <div className="dock__foot">
        <Button variant="soft" onClick={onClose}>Batal</Button>
        <SampleAction variant="dark">Kirim laporan</SampleAction>
      </div>
    </>
  );
}
