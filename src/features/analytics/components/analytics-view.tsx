'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { DockHead, SideDock } from '@/components/layout/app-shell';
import {
  ButtonLink, ChevronLeftIcon, Chip, Donut, DownloadIcon, Legend, LineChart, Meter, PageHead, SampleAction, SampleBadge, StatCard, StatusDot,
  Tag, BedIcon, PlusIcon, EmptyState, SelectField, ChartIcon, ClockIcon, UsersIcon, WalletIcon,
} from '@/components/ui';
import { EXPENSE_CATEGORIES, YEAR } from '@/features/finance/sample-data';
import { formatJuta } from '@/lib/format';
import { routes } from '@/lib/routes';
import { SAMPLE, sample } from '@/lib/sample';

import './analytics.css';

const COLORS = ['var(--ap-primary)', '#ff6a1a', 'var(--ap-ink)'];
// ponytail: occupancy history needs stored snapshots (BACKEND-GAPS.md); sample trend ending at today's real occupancy.
const TREND = SAMPLE ? [-12, -10, -8, -9, -6, -5, -4, -3, -4, -2, -1, 0] : [0];
const AGING = sample([{ label: '0–30 hari', amount: 5_200_000, who: '4 penyewa' }, { label: '31–60 hari', amount: 2_400_000, who: '1' }, { label: '> 60 hari', amount: 1_000_000, who: '1' }]);

export type AnalyticsProperty = { id: string; name: string; occupancy: number; rooms: number; occupied: number };

export function AnalyticsView({ properties, activeId }: { properties: AnalyticsProperty[]; activeId: string | null }) {
  const router = useRouter();
  const [open, setOpen] = useState<boolean | null>(null);
  const shown = activeId ? properties.filter((p) => p.id === activeId) : properties;
  const rooms = shown.reduce((t, p) => t + p.rooms, 0);
  const occupied = shown.reduce((t, p) => t + p.occupied, 0);
  const occ = rooms ? Math.round((occupied / rooms) * 100) : 0;
  const income = YEAR.reduce((t, m) => t + m.in, 0);
  const spend = YEAR.reduce((t, m) => t + m.out, 0);
  const catTotal = EXPENSE_CATEGORIES.reduce((t, c) => t + c.amount, 0);
  const topCat = [...EXPENSE_CATEGORIES].sort((a, b) => b.amount - a.amount)[0];
  const trendSeries = shown.slice(0, 3);
  const title = activeId ? shown[0]?.name ?? 'Properti' : 'Semua properti';

  return (
    <>
      <div className="dash">
        <PageHead title="Analitik"
          tag={<Link href={routes.dashboard} className="an__back"><ChevronLeftIcon width={14} height={14} />Ringkasan</Link>}
          lead={<>{title} · Desember 2025 – November 2026 <SampleBadge title="Okupansi saat ini asli; angka keuangan & tren masih contoh." /></>}
          actions={<>
            <SelectField variant="pill" label="Properti" value={activeId ?? ''}
              onChange={(e) => router.push(e.target.value ? `${routes.analytics}?property=${e.target.value}` : routes.analytics)}>
              <option value="">Semua properti</option>
              {properties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </SelectField>
            <ButtonLink href={routes.annualReport} variant="dark"><DownloadIcon />Unduh laporan PDF</ButtonLink>
          </>} />

        <div className="stats stats--5">
          <StatCard label="Okupansi saat ini" icon={<BedIcon />} empty={rooms ? undefined : 'Belum ada kamar'}>
            <span className="big">{occ}%</span><Chip><StatusDot status="paid" />{occupied} / {rooms} kamar</Chip>
          </StatCard>
          <StatCard label="Tingkat terkumpul" icon={<WalletIcon />} empty={SAMPLE ? undefined : 'Belum ada tagihan'}>
            <span className="big">{SAMPLE ? '92%' : '–'}</span><Meter percent={SAMPLE ? 92 : 0} label="Persen terkumpul" />
          </StatCard>
          <StatCard label="Rata-rata telat" icon={<ClockIcon />} empty={SAMPLE ? undefined : 'Belum ada tagihan'}>
            <span className="big">{SAMPLE ? '2,4' : '–'}<small> hari</small></span><Chip>{SAMPLE ? <><StatusDot status="late" />Sep paling lambat</> : 'belum ada tagihan'}</Chip>
          </StatCard>
          <StatCard label="Laba bersih" icon={<ChartIcon />} empty={SAMPLE ? undefined : 'Belum ada transaksi'}>
            <span className="big">{formatJuta(income - spend)}<small> jt</small></span><Tag>Margin {income ? Math.round(((income - spend) / income) * 100) : 0}%</Tag>
          </StatCard>
          <StatCard label="Lama tinggal" icon={<UsersIcon />} empty={SAMPLE ? undefined : 'Belum ada riwayat'}>
            <span className="big">{SAMPLE ? '14' : '–'}<small> bln</small></span><Chip>rata-rata</Chip>
          </StatCard>
        </div>

        <div className="agrid">
          <section className="ap-card ac">
            <div className="ac__h">
              <div><h2 className="h2">Pendapatan vs pengeluaran</h2><span className="cap">{title} · 12 bulan</span></div>
              <Legend items={[{ name: 'Masuk', color: COLORS[0] }, { name: 'Keluar', color: COLORS[1] }]} />
            </div>
            <LineChart label="Pendapatan dan pengeluaran 12 bulan" labels={YEAR.map((m) => m.month)} format={(v) => `${formatJuta(v)} jt`}
              series={[{ name: 'Masuk', color: COLORS[0] }, { name: 'Keluar', color: COLORS[1] }]} values={YEAR.map((m) => [m.in, m.out])} height={180}
              emptyTitle="Belum ada transaksi" emptyText="Pendapatan dan pengeluaran 12 bulan tampil di sini setelah dicatat di Keuangan."
              emptyAction={<ButtonLink href={routes.finance} size="sm"><PlusIcon />Catat di Keuangan</ButtonLink>} />
            <div className={income ? 'ac__f' : 'ac__f ac__f--empty'}>
              <div><span className="cap">Pendapatan</span><b>{income ? `Rp ${formatJuta(income)} jt` : 'Rp –'}</b><span className="cap">{income ? `rata-rata ${formatJuta(income / 12)} jt` : 'belum ada data'}</span></div>
              <div><span className="cap">Pengeluaran</span><b>{income ? `Rp ${formatJuta(spend)} jt` : 'Rp –'}</b><span className="cap">{income ? 'per 12 bulan' : 'belum ada data'}</span></div>
              <div><span className="cap">Laba bersih</span><b>{income ? `Rp ${formatJuta(income - spend)} jt` : 'Rp –'}</b><span className="cap">{income ? `margin ${Math.round(((income - spend) / income) * 100)}%` : 'belum ada data'}</span></div>
            </div>
          </section>

          <section className="ap-card ac">
            <div className="ac__h">
              <div><h2 className="h2">Tren okupansi</h2><span className="cap">Saat ini {occ}%</span></div>
              <Legend items={trendSeries.map((p, i) => ({ name: p.name, color: COLORS[i] }))} />
            </div>
            <LineChart label="Tren okupansi per properti" labels={YEAR.map((m) => m.month)} format={(v) => `${v}%`} min={50} height={180}
              series={trendSeries.map((p, i) => ({ name: p.name, color: COLORS[i], dashed: i > 0 }))}
              values={TREND.map((d) => trendSeries.map((p) => Math.max(50, Math.min(100, p.occupancy + d))))} />
            <div className="ac__f">
              {trendSeries.map((p) => <div key={p.id}><span className="cap">{p.name}</span><b>{p.occupancy}%</b><span className="cap">{p.occupied} / {p.rooms} kamar</span></div>)}
            </div>
          </section>

          <section className="ap-card ac">
            <div className="ac__h"><div><h2 className="h2">Umur tunggakan</h2><span className="cap">{SAMPLE ? '6 penyewa · Rp 8,6 jt' : 'Per kelompok hari telat'}</span></div></div>
            <div className="stack">
              {!AGING.length && <EmptyState size="sm" icon={<ClockIcon />} title="Belum ada tunggakan" text="Tunggakan dikelompokkan per umur setelah ada tagihan." />}
              {AGING.map((a, i) => (
                <div key={a.label} className="tbar">
                  <span className="cap">{a.label}</span>
                  <div className="tbar__track"><div className={i ? 'tbar__fill tbar__fill--hot' : 'tbar__fill'} style={{ width: `${(a.amount / AGING[0].amount) * 100}%` }}>
                    Rp {formatJuta(a.amount)} jt · {a.who}
                  </div></div>
                </div>
              ))}
            </div>
            <div className={SAMPLE ? 'ac__f' : 'ac__f ac__f--empty'}>
              <div><span className="cap">Rata-rata telat</span><b>{SAMPLE ? '2,4 hari' : '–'}</b><span className="cap">{SAMPLE ? '−0,3 vs bln lalu' : 'belum ada data'}</span></div>
              <div><span className="cap">Terlama</span><b>{SAMPLE ? '64 hari' : '–'}</b><span className="cap">{SAMPLE ? 'Kenanga B-04' : 'belum ada data'}</span></div>
              <div><span className="cap">Tertagih bulan ini</span><b>{SAMPLE ? '92%' : '–'}</b><span className="cap">{SAMPLE ? 'dari tagihan' : 'belum ada data'}</span></div>
            </div>
          </section>

          <section className="ap-card ac">
            <div className="ac__h"><div><h2 className="h2">Pengeluaran per kategori</h2><span className="cap">{catTotal ? `Bulan ini · Rp ${formatJuta(catTotal)} jt` : 'Bulan ini'}</span></div></div>
            <div className="donut-wrap">
              <Donut label="Pengeluaran per kategori" items={EXPENSE_CATEGORIES} center={<><b>{formatJuta(catTotal)}</b><span className="cap">jt / bulan</span></>} />
              {!catTotal && <div className="dlist"><b>Belum ada pengeluaran</b><span className="cap">Catat pengeluaran di Keuangan untuk melihat pembagian per kategori.</span></div>}
              <div className="dlist">
                {EXPENSE_CATEGORIES.map((c) => (
                  <div key={c.name} className="drow"><i style={{ background: c.color }} /><span>{c.name}</span>
                    <span className="cap">Rp {formatJuta(c.amount)} jt</span><b>{Math.round((c.amount / catTotal) * 100)}%</b></div>
                ))}
              </div>
            </div>
            <div className={catTotal ? 'ac__f' : 'ac__f ac__f--empty'}>
              <div><span className="cap">Terbesar</span><b>{topCat ? topCat.name : '–'}</b><span className="cap">{topCat ? `${Math.round((topCat.amount / catTotal) * 100)}% dari total` : 'belum ada data'}</span></div>
              <div><span className="cap">Kamar terbaik</span><b>{SAMPLE ? '203 · Melati' : '–'}</b><span className="cap">{SAMPLE ? 'Rp 15 jt / tahun' : 'belum ada data'}</span></div>
              <div><span className="cap">Kosong terlama</span><b>{SAMPLE ? 'Anggrek 06' : '–'}</b><span className="cap">{SAMPLE ? '64 hari' : 'belum ada data'}</span></div>
            </div>
          </section>
        </div>
      </div>

      <SideDock label="Insight" open={open}>
        <DockHead title="Insight" onClose={() => setOpen(false)} />
        <SampleBadge />
        {shown.filter((p) => p.rooms > p.occupied).map((p) => (
          <div key={p.id} className="ap-tile stack">
            <Tag>Peluang</Tag><b>{p.name}: {p.rooms - p.occupied} kamar kosong</b>
            <span className="cap">Pertimbangkan promo bulan pertama atau sesuaikan harga.</span>
          </div>
        ))}
        {SAMPLE && <div className="ap-tile stack">
          <Tag tone="danger">Perhatian</Tag><b>Biaya perbaikan naik 40% di April</b><span className="cap">Sebagian besar servis AC.</span>
        </div>}
        <SampleAction variant="dark" block>Jadwalkan laporan bulanan</SampleAction>
      </SideDock>
    </>
  );
}
