'use client';

import { useState, type ReactNode } from 'react';

import { DockHead, SideDock } from '@/components/layout/app-shell';
import { DateField,
  Button, Chip, ChoiceTiles, EmptyState, DownloadIcon, Legend, LineChart, MoneyInput, PageHead, PlusIcon, SampleAction, SampleBadge,
  SegmentedControl, SelectField, StackBar, StatCard, StatusDot, Tag, TextField, UploadIcon, WalletIcon,
} from '@/components/ui';
import { formatJuta, formatRupiah, monthLabel, todayJakarta } from '@/lib/format';

import { CASHFLOW, EXPENSE_CATEGORIES, TRANSACTIONS } from '../sample-data';

const jt = (v: number) => `${formatJuta(v)} jt`;
const IN = 'var(--ap-primary)';
const OUT = '#ff6a1a';

export function CashFlow({ tabs, nav, propertyName, roomNumbers }: { tabs: ReactNode; nav: ReactNode; propertyName: string; roomNumbers: string[] }) {
  const [filter, setFilter] = useState<'all' | 'in' | 'out'>('all');
  const [open, setOpen] = useState(false);
  const ZERO = { month: '', in: 0, out: 0 };
  const now = CASHFLOW.at(-1) ?? ZERO;
  const prev = CASHFLOW.at(-2) ?? ZERO;
  const pct = (a: number, b: number) => (b ? `${a >= b ? '+' : ''}${Math.round(((a - b) / b) * 100)}%` : '–');
  const net6 = CASHFLOW.reduce((t, m) => t + m.in - m.out, 0);
  const outTotal = EXPENSE_CATEGORIES.reduce((t, c) => t + c.amount, 0);
  const [category, setCategory] = useState('');
  const txns = TRANSACTIONS.filter((t) => (filter === 'all' || (filter === 'in' ? t.amount > 0 : t.amount < 0)) && (!category || t.category === category));
  const in6 = CASHFLOW.reduce((t, m) => t + m.in, 0);
  const out6 = CASHFLOW.reduce((t, m) => t + m.out, 0);
  const topOut = [...CASHFLOW].sort((a, b) => b.out - a.out)[0];
  const best = [...CASHFLOW].sort((a, b) => b.in - b.out - (a.in - a.out))[0];
  const has = CASHFLOW.length > 0;
  // ponytail: month picker only changes the label until transactions come from an API (BACKEND-GAPS.md).
  const months = [0, 1, 2].map((i) => monthLabel(i));
  const [month, setMonth] = useState(months[0]);

  return (
    <>
      <div className="dash">
        {tabs}
        <PageHead title="Keuangan" lead={<>{propertyName} · {month} <SampleBadge /></>} tabs={nav}
          actions={<>
            <SelectField variant="pill" label="Bulan" value={month} onChange={(e) => setMonth(e.target.value)}>
              {months.map((m) => <option key={m} value={m}>{m}</option>)}
            </SelectField>
            <SampleAction variant="ghost"><DownloadIcon />Ekspor</SampleAction>
            <Button onClick={() => setOpen(true)}><PlusIcon />Catat transaksi</Button>
          </>} />

        <div className="stats stats--3">
          <StatCard label="Masuk" icon={<WalletIcon />} empty={CASHFLOW.length ? undefined : 'Belum ada transaksi'}>
            <span className="big">{formatJuta(now.in)}<small> jt</small></span><Chip><StatusDot status="paid" />{pct(now.in, prev.in)} vs bln lalu</Chip>
          </StatCard>
          <StatCard label="Keluar" icon={<WalletIcon />} empty={CASHFLOW.length ? undefined : 'Belum ada transaksi'}>
            <span className="big">{formatJuta(now.out)}<small> jt</small></span><Chip><StatusDot status="late" />{pct(now.out, prev.out)} vs bln lalu</Chip>
          </StatCard>
          <StatCard label="Bersih" icon={<WalletIcon />} empty={CASHFLOW.length ? undefined : 'Belum ada transaksi'}>
            <span className="big">{formatJuta(now.in - now.out)}<small> jt</small></span><Tag>Margin {now.in ? Math.round(((now.in - now.out) / now.in) * 100) : 0}%</Tag>
          </StatCard>
        </div>

        <section className="ap-card stack">
          <div className="row row--between">
            <div><h2 className="h2">Arus kas</h2><span className="cap">{propertyName}</span></div>
            <Chip>6 bulan</Chip>
          </div>
          {has && <div className="row"><span className="big big--md">{formatJuta(net6)}<small> jt</small></span><span className="cap">bersih 6 bulan</span></div>}
          <LineChart label="Pemasukan dan pengeluaran 6 bulan" labels={CASHFLOW.map((m) => m.month)} format={jt}
            series={[{ name: 'Masuk', color: IN }, { name: 'Keluar', color: OUT }]} values={CASHFLOW.map((m) => [m.in, m.out])}
            emptyTitle="Catat pemasukan pertamamu" emptyText="Arus kas 6 bulan terakhir tampil di sini setelah ada transaksi."
            emptyAction={<Button size="sm" onClick={() => setOpen(true)}><PlusIcon />Catat transaksi</Button>} />
          <div className="row row--between">
            <Legend items={[{ name: 'Pemasukan', color: IN }, { name: 'Pengeluaran', color: OUT }]} />
            {has && <span className="cap">Arahkan kursor ke grafik untuk detail bulan</span>}
          </div>
          <div className={has ? 'cf__sum' : 'cf__sum cf__sum--empty'}>
            <div><span className="cap">Masuk</span><b>{has ? `Rp ${jt(in6)}` : 'Rp –'}</b><span className="cap">{has ? '6 bulan' : 'belum ada data'}</span></div>
            <div><span className="cap">Keluar</span><b>{has ? `Rp ${jt(out6)}` : 'Rp –'}</b><span className="cap">{has ? `tertinggi ${topOut.month}` : 'belum ada data'}</span></div>
            <div><span className="cap">Rata-rata bersih</span><b>{has ? `Rp ${jt(net6 / CASHFLOW.length)}` : 'Rp –'}</b><span className="cap">{has ? 'per bulan' : 'belum ada data'}</span></div>
            <div><span className="cap">Bulan terbaik</span><b>{has ? best.month : '–'}</b><span className="cap">{has ? `Rp ${jt(best.in - best.out)}` : 'belum ada data'}</span></div>
          </div>
        </section>

        <section className="ap-card stack">
          <div className="row row--between"><h2 className="h2">Pengeluaran {monthLabel().split(' ')[0]} per kategori</h2>{outTotal > 0 && <Tag>Rp {jt(outTotal)}</Tag>}</div>
          {!EXPENSE_CATEGORIES.length && <EmptyState size="sm" icon={<WalletIcon />} title="Belum ada pengeluaran"
            text="Catat pengeluaran seperti listrik, gaji, atau perbaikan untuk melihat rinciannya per kategori." />}
          {EXPENSE_CATEGORIES.length > 0 && <StackBar label="Pengeluaran per kategori" items={EXPENSE_CATEGORIES} />}
          {EXPENSE_CATEGORIES.length > 0 && <div className="catgrid">
            {EXPENSE_CATEGORIES.map((c) => (
              <div key={c.name} className="cat">
                <i style={{ background: c.color }} /><span>{c.name}</span><b>Rp {jt(c.amount)}</b>
                <span className="cap">{Math.round((c.amount / outTotal) * 100)}%</span>
              </div>
            ))}
          </div>}
        </section>

        <section className="ap-card stack">
          <div className="row row--between">
            <SegmentedControl label="Jenis transaksi" tone="soft" value={filter} onChange={setFilter}
              options={[{ value: 'all', label: 'Semua' }, { value: 'in', label: 'Masuk' }, { value: 'out', label: 'Keluar' }]} />
            <SelectField variant="pill" label="Kategori" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">Semua kategori</option>
              {['Sewa', 'Utilitas', 'Perbaikan', 'Gaji', 'Lainnya'].map((c) => <option key={c} value={c}>{c}</option>)}
            </SelectField>
          </div>
          <div className="tbl" style={{ '--cols': '70px minmax(180px,2fr) minmax(100px,1fr) minmax(100px,1fr) 150px' } as React.CSSProperties}>
            {txns.length > 0 && <div className="trow trow--head"><span>TANGGAL</span><span>JUDUL</span><span>KATEGORI</span><span>METODE</span><span className="amt">JUMLAH</span></div>}
            {txns.length === 0 && (TRANSACTIONS.length
              ? <EmptyState size="sm" icon={<WalletIcon />} title="Tidak ada yang cocok" text="Coba ganti jenis atau kategori transaksi." />
              : <EmptyState size="sm" icon={<WalletIcon />} title="Belum ada transaksi"
                text="Catat pembayaran sewa, listrik, gaji penjaga, atau perbaikan. Semua tampil di sini dan otomatis masuk ke grafik arus kas."
                action={<Button size="sm" onClick={() => setOpen(true)}><PlusIcon />Catat transaksi pertama</Button>} />)}
            {txns.map((t) => (
              <div key={t.date + t.title} className="trow">
                <span>{t.date}</span><b>{t.title}</b><span><Chip>{t.category}</Chip></span><span className="cap">{t.method}</span>
                <b className={t.amount > 0 ? 'amt amt--in' : 'amt'}>{t.amount > 0 ? '+ ' : '− '}{formatRupiah(Math.abs(t.amount))}</b>
              </div>
            ))}
          </div>
        </section>
      </div>

      <SideDock label="Catat transaksi" open={open}>
        <TransactionForm roomNumbers={roomNumbers} onClose={() => setOpen(false)} />
      </SideDock>
    </>
  );
}

function TransactionForm({ roomNumbers, onClose }: { roomNumbers: string[]; onClose: () => void }) {
  const [amount, setAmount] = useState(0);
  return (
    <>
      <DockHead title="Catat transaksi" onClose={onClose} />
      <ChoiceTiles legend="Jenis" name="kind" columns={2} defaultValue="out" options={[{ value: 'in', label: 'Masuk' }, { value: 'out', label: 'Keluar' }]} />
      <TextField label="Judul" placeholder="mis. Servis AC kamar 206" />
      <div className="grid2">
        <SelectField label="Kategori" defaultValue="Perbaikan">
          {['Perbaikan', 'Utilitas', 'Gaji', 'Sewa', 'Lainnya'].map((c) => <option key={c}>{c}</option>)}
        </SelectField>
        <DateField label="Tanggal" defaultValue={todayJakarta()} />
      </div>
      <div className="grid2">
        <MoneyInput label="Jumlah" value={amount} onChange={setAmount} />
        <SelectField label="Metode" defaultValue="Transfer">{['Transfer', 'Tunai', 'QRIS'].map((m) => <option key={m}>{m}</option>)}</SelectField>
      </div>
      <SelectField label="Kamar (opsional)" defaultValue="">
        <option value="">—</option>
        {roomNumbers.map((n) => <option key={n}>{n}</option>)}
      </SelectField>
      <button type="button" className="drop"><UploadIcon />Unggah nota / bukti</button>
      <SampleAction variant="dark" block>Simpan transaksi</SampleAction>
    </>
  );
}
