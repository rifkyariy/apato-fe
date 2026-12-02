'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';

import { DockHead, SideDock } from '@/components/layout/app-shell';
import {
  Button, ButtonLink, ChartIcon, Chip, ChoiceTiles, EmptyState, DownloadIcon, FileIcon, PageHead, PlusIcon, SampleAction, SampleBadge, SelectField,
  StatusDot, Tag, ToggleRow, WalletIcon,
} from '@/components/ui';
import { routes } from '@/lib/routes';

import { REPORT_TEMPLATES, REPORTS } from '../sample-data';

export function Reports({ tabs, nav, propertyName, properties, email }: {
  tabs: ReactNode; nav: ReactNode; propertyName: string; properties: string[]; email: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="dash">
        {tabs}
        <PageHead title="Keuangan" lead={<>{propertyName} · laporan &amp; ekspor <SampleBadge /></>} tabs={nav}
          actions={<Button onClick={() => setOpen(true)}><PlusIcon />Buat laporan</Button>} />

        <section className="ap-card stack">
          <div className="row row--between"><h2 className="h2">Template</h2><span className="cap">Pilih untuk membuat laporan baru</span></div>
          <div className="rtgrid">
            {REPORT_TEMPLATES.map((t, i) => (
              <button key={t.title} type="button" className="rtpl" onClick={() => setOpen(true)}>
                <span className="fc-ico fc-ico--cool">{i % 2 ? <WalletIcon /> : <ChartIcon />}</span>
                <b>{t.title}</b><span className="cap">{t.sub}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="ap-card stack">
          <div className="row row--between"><h2 className="h2">Laporan bulanan</h2><Chip>Dibuat otomatis tiap tanggal 1</Chip></div>
          <div>
            {!REPORTS.length && <EmptyState size="sm" icon={<FileIcon />} title="Belum ada laporan bulanan"
              text="Laporan dibuat otomatis tiap tanggal 1 setelah ada transaksi tercatat. Pilih template di atas untuk membuat sekarang." />}
            {REPORTS.map((r) => (
              <div key={r.title} className="srow rrow">
                <span className="fc-ico fc-ico--cool"><FileIcon /></span>
                <div className="rrow__text"><b>{r.title}</b><div className="cap">{r.sub}</div></div>
                {r.yearly ? <Tag>Tahunan</Tag> : <Chip><StatusDot status={r.final ? 'paid' : 'due'} />{r.final ? 'Final' : 'Berjalan'}</Chip>}
                <ButtonLink href={routes.annualReport} variant="ghost" size="sm">Lihat</ButtonLink>
                <ButtonLink href={`${routes.annualReport}?print=1`} variant="ghost" size="sm"><DownloadIcon />PDF</ButtonLink>
                <SampleAction variant="ghost" size="sm">Excel</SampleAction>
              </div>
            ))}
          </div>
        </section>

        <section className="ap-card">
          <h2 className="h2">Kirim otomatis</h2>
          <ToggleRow title="Email laporan bulanan" description={`${email} · tiap tanggal 1, 08.00`} defaultChecked />
          <ToggleRow title="Kirim ke akuntan" description="Isi email akuntan · format Excel" />
          <ToggleRow title="Ringkasan mingguan via WhatsApp" description="Setiap Senin pagi" />
        </section>
      </div>

      <SideDock label="Buat laporan" open={open}>
        <DockHead title="Buat laporan" onClose={() => setOpen(false)} />
        <ChoiceTiles legend="Jenis laporan" name="kind" columns={2} defaultValue="pl"
          options={[{ value: 'pl', label: 'Laba rugi' }, { value: 'cf', label: 'Arus kas' }, { value: 'bill', label: 'Tagihan' }, { value: 'tax', label: 'Pajak' }]} />
        <div className="grid2">
          <SelectField label="Dari" defaultValue="Des 2025">{['Des 2025', 'Jun 2026', 'Nov 2026'].map((m) => <option key={m}>{m}</option>)}</SelectField>
          <SelectField label="Sampai" defaultValue="Nov 2026">{['Nov 2026', 'Okt 2026'].map((m) => <option key={m}>{m}</option>)}</SelectField>
        </div>
        <SelectField label="Properti" defaultValue="all">
          <option value="all">Semua properti</option>
          {properties.map((p) => <option key={p}>{p}</option>)}
        </SelectField>
        <ChoiceTiles legend="Format" name="format" columns={2} defaultValue="pdf" options={[{ value: 'pdf', label: 'PDF' }, { value: 'xls', label: 'Excel' }]} />
        <ToggleRow title="Sertakan rincian transaksi" description="Lampiran per transaksi" defaultChecked />
        <Link href={routes.annualReport} className="ap-tile ajtile">
          <span className="fc-ico fc-ico--cool"><FileIcon /></span>
          <span><b>Pratinjau template</b><br /><span className="cap">Contoh laporan 3 halaman</span></span>
        </Link>
        <div className="dock__foot">
          <Button variant="soft" onClick={() => setOpen(false)}>Batal</Button>
          <ButtonLink href={`${routes.annualReport}?print=1`} variant="dark"><DownloadIcon />Buat &amp; unduh</ButtonLink>
        </div>
      </SideDock>
    </>
  );
}
