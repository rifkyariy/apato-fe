'use client';

import { useState, type ReactNode } from 'react';

import { DockHead, SideDock } from '@/components/layout/app-shell';
import {
  AlertTriangleIcon, Avatar, Button, CardIcon, CashIcon, CheckCircle2Icon, Chip, ChoiceTiles, cn, DownloadIcon, EmptyState, FileIcon,
  MoneyInput, PageHead, PlusIcon, QrIcon, ReceiptBellIcon, SampleAction, SampleBadge, SegmentedControl, SelectField, SendIcon, StatCard,
  StatusDot, Tag, ToggleRow, UploadIcon, WalletIcon,
} from '@/components/ui';
import type { PayState } from '@/features/rooms/room-view';
import { formatJuta, formatRupiah, monthLabel } from '@/lib/format';

import { ELECTRICITY, LATE_FEE } from '../sample-data';

export type Bill = { roomId: string; room: string; tenant: string; amount: number; state: PayState };
type Filter = 'all' | 'due' | 'late' | 'paid';
type Panel = { kind: 'pay' | 'receipt'; bill: Bill } | { kind: 'remind' | 'new' } | null;

const total = (b: Bill) => b.amount + (b.state.kind === 'late' ? ELECTRICITY + LATE_FEE : ELECTRICITY);
const isOpen = (b: Bill) => b.state.kind === 'late' || b.state.kind === 'due';

export function BillsBoard({ tabs, nav, propertyName, bills, initialPanel }: {
  tabs: ReactNode; nav: ReactNode; propertyName: string; bills: Bill[]; initialPanel?: string;
}) {
  const [filter, setFilter] = useState<Filter>('all');
  const firstOpen = bills.find(isOpen) ?? bills[0];
  const [panel, setPanel] = useState<Panel>(
    initialPanel === 'new' ? { kind: 'new' } : initialPanel === 'pay' && firstOpen ? { kind: 'pay', bill: firstOpen } : null,
  );

  const sum = (list: Bill[]) => list.reduce((t, b) => t + total(b), 0);
  const late = bills.filter((b) => b.state.kind === 'late');
  const due = bills.filter((b) => b.state.kind === 'due');
  const paid = bills.filter((b) => !isOpen(b));
  const billed = sum(bills);
  const paidPct = billed ? Math.round((sum(paid) / billed) * 100) : 0;
  const shown = bills.filter((b) => filter === 'all' || (filter === 'paid' ? !isOpen(b) : b.state.kind === filter));

  return (
    <>
      <div className="dash">
        {tabs}
        <PageHead title="Keuangan" tabs={nav}
          lead={<>{propertyName} · {monthLabel()}{bills.length > 0 && ` · Rp ${formatJuta(sum(paid))} jt terkumpul dari Rp ${formatJuta(billed)} jt`} <SampleBadge /></>}
          actions={<>
            <Button variant="ghost" onClick={() => setPanel({ kind: 'remind' })} disabled={!late.length && !due.length}><SendIcon />Kirim pengingat</Button>
            <Button onClick={() => setPanel({ kind: 'new' })}><PlusIcon />Buat tagihan</Button>
          </>} />

        <div className="stats">
          <StatCard label="Total tagihan" icon={<ReceiptBellIcon />} empty={bills.length ? undefined : 'Belum ada tagihan'}>
            <span className="big">{formatJuta(billed)}<small> jt</small></span><Chip>{bills.length} tagihan</Chip>
          </StatCard>
          <StatCard label="Lunas" icon={<CheckCircle2Icon />} empty={bills.length ? undefined : 'Belum ada tagihan'}>
            <span className="big">{paidPct}%</span>
            <div className="meter"><div className="meter__fill ap-hatch" style={{ width: `${paidPct}%` }} /></div>
          </StatCard>
          <StatCard label="Belum bayar" icon={<WalletIcon />} empty={bills.length ? undefined : 'Belum ada tagihan'}>
            <span className="big">{formatJuta(sum(due))}<small> jt</small></span><Chip><StatusDot status="due" />{due.length} penyewa</Chip>
          </StatCard>
          <StatCard label="Telat" icon={<AlertTriangleIcon />} empty={bills.length ? undefined : 'Belum ada tagihan'} className="stat--warn">
            <span className="big">{formatJuta(sum(late))}<small> jt</small></span><Tag>{late.length} penyewa</Tag>
          </StatCard>
        </div>

        <section className="ap-card stack">
          <div className="row row--between">
            <SegmentedControl label="Filter tagihan" value={filter} onChange={setFilter} tone="soft" options={[
              { value: 'all', label: <>Semua <Tag>{bills.length}</Tag></> },
              { value: 'due', label: 'Belum bayar' },
              { value: 'late', label: <>Telat {late.length > 0 && <Tag tone="danger">{late.length}</Tag>}</> },
              { value: 'paid', label: 'Lunas' },
            ]} />
            <SampleBadge title="Status bayar contoh: belum ada API tagihan. Penyewa, kamar, dan harga sewa adalah data asli." />
          </div>
          {bills.length === 0 ? (
            <EmptyState icon={<ReceiptBellIcon />} title="Belum ada tagihan bulan ini"
              text="Buat tagihan untuk penyewa yang sudah check-in. Status bayar dan pengingat muncul di sini."
              action={<Button size="sm" onClick={() => setPanel({ kind: 'new' })}><PlusIcon />Buat tagihan</Button>} />
          ) : (
            <div className="tbl" style={{ '--cols': '64px minmax(170px,1.5fr) 96px minmax(130px,1fr) minmax(130px,1fr) 130px' } as React.CSSProperties}>
              <div className="trow trow--head"><span>KAMAR</span><span>PENYEWA</span><span>JATUH TEMPO</span><span>JUMLAH</span><span>STATUS</span><span /></div>
              {shown.map((b) => (
                <div key={b.roomId} className="trow">
                  <b>{b.room}</b>
                  <span className="who"><Avatar name={b.tenant} size="sm" />{b.tenant}</span>
                  <span>1 {monthLabel().split(' ')[0].slice(0, 3)}</span>
                  {isOpen(b) ? <span>{formatRupiah(total(b))}</span> : <span className="cap">Lunas · {b.state.kind === 'repair' ? 'tunai' : 'VA BCA'}</span>}
                  <span><BillStatus state={b.state} /></span>
                  {isOpen(b)
                    ? <Button size="sm" variant={b.state.kind === 'late' ? 'primary' : 'soft'} onClick={() => setPanel({ kind: 'pay', bill: b })}>Catat bayar</Button>
                    : <Button size="sm" variant="ghost" onClick={() => setPanel({ kind: 'receipt', bill: b })}>Kuitansi</Button>}
                </div>
              ))}
              {shown.length === 0 && <EmptyState size="sm" icon={<ReceiptBellIcon />} title="Tidak ada tagihan" text="Tidak ada tagihan dengan status ini." />}
            </div>
          )}
        </section>
      </div>

      <SideDock label="Panel tagihan" open={!!panel}>
        {panel?.kind === 'pay' && <PayPanel key={panel.bill.roomId} bill={panel.bill} onClose={() => setPanel(null)} />}
        {panel?.kind === 'receipt' && <ReceiptPanel bill={panel.bill} propertyName={propertyName} onClose={() => setPanel(null)} />}
        {panel?.kind === 'remind' && <RemindPanel bills={[...late, ...due]} onClose={() => setPanel(null)} />}
        {panel?.kind === 'new' && <NewBillPanel bills={bills} onClose={() => setPanel(null)} />}
      </SideDock>
    </>
  );
}

function BillStatus({ state }: { state: PayState }) {
  if (state.kind === 'late') return <Tag tone="danger">Telat {state.days} hari</Tag>;
  if (state.kind === 'due') return <Chip><StatusDot status="due" />Belum bayar</Chip>;
  return <Chip><StatusDot status="paid" />{state.kind === 'repair' ? 'Manual' : 'Otomatis'}</Chip>;
}

const METHODS = [
  { value: 'transfer', label: 'Transfer', icon: <CardIcon /> },
  { value: 'cash', label: 'Tunai', icon: <CashIcon /> },
  { value: 'qris', label: 'QRIS', icon: <QrIcon /> },
];

function PayPanel({ bill, onClose }: { bill: Bill; onClose: () => void }) {
  const [amount, setAmount] = useState(total(bill));
  return (
    <>
      <DockHead title="Catat bayar" onClose={onClose} />
      <div><span className="cap">Kamar {bill.room} · {bill.tenant}</span><p className="cap">Untuk pembayaran tunai atau transfer di luar gateway.</p></div>
      <div className="lines">
        <div className="ln"><span className="cap">Sewa {monthLabel().split(' ')[0]}</span><span>{formatRupiah(bill.amount)}</span></div>
        <div className="ln"><span className="cap">Listrik (token)</span><span>{formatRupiah(ELECTRICITY)}</span></div>
        {bill.state.kind === 'late' && <div className="ln"><span className="cap">Denda telat</span><span>{formatRupiah(LATE_FEE)}</span></div>}
        <div className="ln ln--tot"><b>Total</b><b>{formatRupiah(total(bill))}</b></div>
      </div>
      <MoneyInput label="Jumlah dibayar" value={amount} onChange={setAmount} />
      <ChoiceTiles legend="Metode" name="method" options={METHODS} defaultValue="transfer" />
      <button type="button" className="drop"><UploadIcon />Unggah bukti bayar</button>
      <SampleAction block>Simpan pembayaran</SampleAction>
      <SampleAction block variant="soft"><SendIcon />Kirim kuitansi WA</SampleAction>
    </>
  );
}

function RemindPanel({ bills, onClose }: { bills: Bill[]; onClose: () => void }) {
  const [picked, setPicked] = useState(bills.map((b) => b.roomId));
  const first = bills.find((b) => picked.includes(b.roomId)) ?? bills[0];
  return (
    <>
      <DockHead title="Kirim pengingat" onClose={onClose} />
      <div className="row row--between">
        <span className="cap">Penerima · {picked.length} dipilih</span>
        <button type="button" className="lnk" onClick={() => setPicked(bills.map((b) => b.roomId))}>Pilih semua</button>
      </div>
      <div className="rlist">
        {bills.map((b) => (
          <label key={b.roomId} className="rcp">
            <input type="checkbox" checked={picked.includes(b.roomId)}
              onChange={(e) => setPicked(e.target.checked ? [...picked, b.roomId] : picked.filter((id) => id !== b.roomId))} />
            <Avatar name={b.tenant} size="sm" />
            <span><b>{b.tenant}</b><span className="cap">{b.room} · {formatRupiah(total(b))}</span></span>
            {b.state.kind === 'late' ? <Tag tone="danger">Telat</Tag> : <Chip>Belum</Chip>}
          </label>
        ))}
      </div>
      <ChoiceTiles legend="Kirim lewat" name="channel" defaultValue="wa"
        options={[{ value: 'wa', label: 'WhatsApp' }, { value: 'email', label: 'Email' }, { value: 'both', label: 'Keduanya' }]} />
      {first && (
        <>
          <span className="cap">Pratinjau</span>
          <div className="wa">
            <div className="bubble">
              Halo <b>{first.tenant.split(' ')[0]}</b>, tagihan kamar <b>{first.room}</b> sebesar <b>{formatRupiah(total(first))}</b> sudah
              jatuh tempo. Bayar lewat tautan: <em>apato.id/b/…</em>
            </div>
          </div>
        </>
      )}
      <div className="dock__foot">
        <Button variant="soft" onClick={onClose}>Batal</Button>
        <SampleAction variant="dark"><SendIcon />Kirim ke {picked.length} penyewa</SampleAction>
      </div>
    </>
  );
}

function NewBillPanel({ bills, onClose }: { bills: Bill[]; onClose: () => void }) {
  const [roomId, setRoomId] = useState(bills[0]?.roomId ?? '');
  const bill = bills.find((b) => b.roomId === roomId);
  const lines = bill ? [['Sewa kamar', bill.amount], ['Listrik', ELECTRICITY], ['Air · flat', 50_000]] as const : [];
  return (
    <>
      <DockHead title="Buat tagihan" onClose={onClose} />
      <ChoiceTiles legend="Untuk" name="scope" columns={2} defaultValue="one"
        options={[{ value: 'one', label: 'Satu penyewa' }, { value: 'all', label: 'Semua kamar' }]} />
      <div className="grid2">
        <SelectField label="Penyewa" value={roomId} onChange={(e) => setRoomId(e.target.value)}>
          {bills.map((b) => <option key={b.roomId} value={b.roomId}>{b.tenant} · {b.room}</option>)}
        </SelectField>
        <SelectField label="Periode" defaultValue="next">
          <option value="next">{monthLabel(1)}</option>
          <option value="now">{monthLabel()}</option>
        </SelectField>
      </div>
      <span className="cap">Rincian</span>
      <div className="lines">
        {lines.map(([l, v]) => <div key={l} className="ln"><span>{l}</span><b>{formatRupiah(v)}</b></div>)}
        <div className="ln ln--tot"><span>Total</span><b>{formatRupiah(lines.reduce((t, [, v]) => t + v, 0))}</b></div>
      </div>
      <ToggleRow title="Kirim tautan bayar via WA" description="VA, QRIS & e-wallet otomatis" defaultChecked />
      <div className="dock__foot">
        <Button variant="soft" onClick={onClose}>Batal</Button>
        <SampleAction variant="dark">Buat tagihan</SampleAction>
      </div>
    </>
  );
}

function ReceiptPanel({ bill, propertyName, onClose }: { bill: Bill; propertyName: string; onClose: () => void }) {
  return (
    <>
      <DockHead title="Kuitansi" onClose={onClose} />
      <div className={cn('rcpt')}>
        <div className="row row--between"><b>apato</b><span className="stamp">LUNAS</span></div>
        <div><div className="cap">KUITANSI PEMBAYARAN</div><div className="cap">{monthLabel()} · contoh</div></div>
        <div className="ln"><span className="cap">Diterima dari</span><b>{bill.tenant}</b></div>
        <div className="ln"><span className="cap">Properti</span><b>{propertyName} · {bill.room}</b></div>
        <div className="ln"><span className="cap">Periode</span><b>{monthLabel()}</b></div>
        <div className="rcpt__rule" />
        <div className="ln"><span>Sewa kamar</span><span>{formatRupiah(bill.amount)}</span></div>
        <div className="ln"><span>Listrik</span><span>{formatRupiah(ELECTRICITY)}</span></div>
        <div className="ln ln--tot"><span>Total dibayar</span><b>{formatRupiah(bill.amount + ELECTRICITY)}</b></div>
        <div className="cap">Kuitansi elektronik sah tanpa tanda tangan</div>
      </div>
      <SampleBadge />
      <div className="dock__foot">
        <SampleAction variant="soft"><FileIcon />PDF</SampleAction>
        <SampleAction variant="dark"><DownloadIcon />Kirim WA</SampleAction>
      </div>
    </>
  );
}
