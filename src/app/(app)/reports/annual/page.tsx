import { ButtonLink, ChevronLeftIcon, Legend, LineChart, SampleBadge, StackBar } from '@/components/ui';
import { requireVerifiedUser } from '@/features/auth/guards';
import { EXPENSE_CATEGORIES, YEAR } from '@/features/finance/sample-data';
import { requireProperties } from '@/features/properties/guards';
import { PrintButton } from '@/features/reports/print-button';
import { formatJuta } from '@/lib/format';
import { routes } from '@/lib/routes';
import { SAMPLE } from '@/lib/sample';

import '@/features/reports/report.css';

export const instant = false;
export const metadata = { title: 'Laporan analitik · Apato' };

const jt = (v: number) => `Rp ${formatJuta(v)} jt`;
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);

export default async function AnnualReportPage({ searchParams }: PageProps<'/reports/annual'>) {
  const [user, items, { print }] = await Promise.all([requireVerifiedUser(), requireProperties(), searchParams]);
  const income = YEAR.reduce((t, m) => t + m.in, 0);
  const spend = YEAR.reduce((t, m) => t + m.out, 0);
  const rooms = items.reduce((t, i) => t + i.dashboard.total_rooms, 0);
  const occupied = items.reduce((t, i) => t + i.dashboard.occupied_rooms, 0);
  const catTotal = EXPENSE_CATEGORIES.reduce((t, c) => t + c.amount, 0);

  const head = (
    <div className="rp__rh">
      <div className="rp__brand">
        {/* eslint-disable-next-line @next/next/no-img-element -- small static SVG */}
        <img src="/apato-logo.svg" alt="" width={34} height={27} /><b>apato</b>
      </div>
      <span className="cap">Laporan Analitik · Des 2025 – Nov 2026</span>
    </div>
  );
  const foot = (n: number) => <div className="rp__ft"><span>Apato · Laporan Analitik · {user.name}</span><span>Halaman {n} dari 3</span></div>;

  return (
    <div className="rp">
      <div className="rp__bar">
        <ButtonLink href={routes.reports} variant="ghost"><ChevronLeftIcon />Kembali</ButtonLink>
        <SampleBadge title="Angka keuangan contoh: belum ada API tagihan & pengeluaran." />
        <PrintButton auto={print === '1'} />
      </div>

      <article className="rp__pg">
        {head}
        <div className="rp__title">
          <span className="cap rp__eyebrow">LAPORAN ANALITIK TAHUNAN</span>
          <h1>Semua properti · Des 2025 – Nov 2026</h1>
          <span className="cap">Disiapkan untuk {user.name} · {items.length} properti, {rooms} kamar</span>
        </div>
        <section className="rp__hero">
          <div>
            <div className="rp__eyebrow">LABA BERSIH 12 BULAN</div>
            <div className="rp__hero-num">{jt(income - spend)}</div>
            <div>Pendapatan {jt(income)} − pengeluaran {jt(spend)} · margin {pct(income - spend, income)}%</div>
          </div>
          {SAMPLE && <span className="rp__pill">+11% vs tahun lalu</span>}
        </section>
        <div className="rp__kpis">
          <div><span className="cap">Okupansi saat ini</span><b>{pct(occupied, rooms)}%</b><span className="cap">{occupied} dari {rooms} kamar</span></div>
          <div><span className="cap">Tingkat terkumpul</span><b>92%</b><span className="cap">tagihan lunas</span></div>
          <div><span className="cap">Rata-rata telat bayar</span><b>2,4 hari</b><span className="cap">terlama September</span></div>
          <div><span className="cap">Rata-rata lama tinggal</span><b>14 bln</b><span className="cap">8 penyewa keluar</span></div>
        </div>
        <section className="rp__sec">
          <h2>Kinerja per properti</h2>
          <table className="rp__tbl">
            <thead><tr><th>Properti</th><th className="n">Kamar</th><th className="n">Terisi</th><th className="n">Okupansi</th></tr></thead>
            <tbody>
              {items.map(({ property, dashboard: d }) => (
                <tr key={property.id}><td><b>{property.name}</b></td><td className="n">{d.total_rooms}</td><td className="n">{d.occupied_rooms}</td><td className="n">{d.occupancy_percent}%</td></tr>
              ))}
              <tr className="tot"><td>Total</td><td className="n">{rooms}</td><td className="n">{occupied}</td><td className="n">{pct(occupied, rooms)}%</td></tr>
            </tbody>
          </table>
        </section>
        <section className="rp__sec">
          <h2>Sorotan</h2>
          <p className="rp__note"><span className="rp__tag rp__tag--up">Naik</span><span><b>Juli bulan terbaik</b> dengan pendapatan Rp 58 jt dan laba bersih Rp 42 jt.</span></p>
          <p className="rp__note"><span className="rp__tag rp__tag--warn">Perhatian</span><span><b>Pengeluaran April Rp 24 jt</b>, tertinggi tahun ini, didorong servis AC.</span></p>
        </section>
        {foot(1)}
      </article>

      <article className="rp__pg">
        {head}
        <div className="rp__title"><span className="cap rp__eyebrow">BAGIAN 1</span><h1>Keuangan</h1></div>
        <section className="rp__sec">
          <div className="row row--between">
            <h2>Pendapatan vs pengeluaran</h2>
            <Legend items={[{ name: 'Pendapatan', color: '#3a4aff' }, { name: 'Pengeluaran', color: '#ff6a1a' }]} />
          </div>
          <LineChart label="Pendapatan dan pengeluaran per bulan" labels={YEAR.map((m) => m.month)} format={formatJuta} height={180}
            series={[{ name: 'Pendapatan', color: '#3a4aff' }, { name: 'Pengeluaran', color: '#ff6a1a' }]} values={YEAR.map((m) => [m.in, m.out])}
            emptyTitle="Belum ada transaksi tahun ini" emptyText="Grafik terisi setelah pemasukan atau pengeluaran dicatat di Keuangan." />
          <div className={income ? 'rp__totals' : 'rp__totals rp__totals--empty'}>
            <div><span className="cap">Pendapatan</span><b>{income ? `Rp ${formatJuta(income)} jt` : 'Rp –'}</b><span className="cap">{income ? `rata-rata ${formatJuta(income / 12)} jt` : 'belum ada data'}</span></div>
            <div><span className="cap">Pengeluaran</span><b>{income ? `Rp ${formatJuta(spend)} jt` : 'Rp –'}</b><span className="cap">{income ? 'per 12 bulan' : 'belum ada data'}</span></div>
            <div><span className="cap">Laba bersih</span><b>{income ? `Rp ${formatJuta(income - spend)} jt` : 'Rp –'}</b><span className="cap">{income ? `margin ${pct(income - spend, income)}%` : 'belum ada data'}</span></div>
          </div>
        </section>
        <section className="rp__sec">
          <h2>Rincian bulanan (juta rupiah)</h2>
          <table className="rp__tbl">
            <thead><tr><th>Bulan</th><th className="n">Pendapatan</th><th className="n">Pengeluaran</th><th className="n">Bersih</th><th className="n">Margin</th></tr></thead>
            <tbody>
              {YEAR.map((m) => (
                <tr key={m.month}>
                  <td>{m.month}</td><td className="n">{formatJuta(m.in)}</td><td className="n">{formatJuta(m.out)}</td>
                  <td className="n">{formatJuta(m.in - m.out)}</td><td className="n">{pct(m.in - m.out, m.in)}%</td>
                </tr>
              ))}
              <tr className="tot">
                <td>Total 12 bulan</td><td className="n">{formatJuta(income)}</td><td className="n">{formatJuta(spend)}</td>
                <td className="n">{formatJuta(income - spend)}</td><td className="n">{pct(income - spend, income)}%</td>
              </tr>
            </tbody>
          </table>
        </section>
        <section className="rp__sec">
          <h2>Pengeluaran per kategori</h2>
          <StackBar label="Pengeluaran per kategori" items={EXPENSE_CATEGORIES} />
          <Legend items={EXPENSE_CATEGORIES.map((c) => ({ name: `${c.name} · ${pct(c.amount, catTotal)}%`, color: c.color }))} />
        </section>
        {foot(2)}
      </article>

      <article className="rp__pg">
        {head}
        <div className="rp__title"><span className="cap rp__eyebrow">BAGIAN 2</span><h1>Okupansi &amp; penyewa</h1></div>
        <section className="rp__sec">
          <h2>Umur tunggakan</h2>
          <table className="rp__tbl">
            <thead><tr><th>Kelompok</th><th className="n">Penyewa</th><th className="n">Jumlah</th></tr></thead>
            <tbody>
              <tr><td>0–30 hari</td><td className="n">4</td><td className="n">Rp 5,2 jt</td></tr>
              <tr><td>31–60 hari</td><td className="n">1</td><td className="n">Rp 2,4 jt</td></tr>
              <tr><td>&gt; 60 hari</td><td className="n">1</td><td className="n">Rp 1 jt</td></tr>
              <tr className="tot"><td>Total</td><td className="n">6</td><td className="n">Rp 8,6 jt</td></tr>
            </tbody>
          </table>
        </section>
        <section className="rp__sec">
          <h2>Catatan &amp; rekomendasi</h2>
          {items.filter((i) => i.dashboard.vacant_rooms > 0).map((i, n) => (
            <p key={i.property.id} className="rp__note">
              <span className="rp__tag rp__tag--warn">{n + 1}</span>
              <span><b>{i.property.name}:</b> {i.dashboard.vacant_rooms} kamar kosong. Pertimbangkan promo bulan pertama.</span>
            </p>
          ))}
          <p className="rp__note"><span className="rp__tag">i</span><span><b>Penyewa sering telat:</b> aktifkan pengingat H-3 dan autodebet.</span></p>
        </section>
        <p className="cap">Angka dihitung dari tagihan dan transaksi yang tercatat di Apato. Pembayaran di luar aplikasi yang tidak dicatat tidak termasuk.</p>
        {foot(3)}
      </article>
    </div>
  );
}
