import Link from 'next/link';

import {
  Avatar, BellIcon, ButtonLink, Card, Checkbox, Chip, cn, HomeIcon, Meter, ReceiptBellIcon, SampleAction, SampleBadge, SelectField, ShieldIcon,
  StatusDot, Tag, TextareaField, TextField, Toggle, ToggleRow, WalletIcon,
} from '@/components/ui';
import type { Account } from '@/domain/auth';
import { MAX_PROPERTIES_PER_ACCOUNT, type Property, type PropertyDashboard } from '@/domain/property';
import { PayoutSettings } from '@/features/payout/components/payout-settings';
import { BANKS, METHOD_BRANDS } from '@/lib/payment-brands';
import { routes } from '@/lib/routes';

import { PropertySettings } from './property-settings';

import './settings.css';

export const SETTINGS_TABS = [
  { value: 'profile', label: 'Profil & keamanan', icon: <ShieldIcon /> },
  { value: 'property', label: 'Properti', icon: <HomeIcon /> },
  { value: 'billing', label: 'Tagihan & pembayaran', icon: <WalletIcon /> },
  { value: 'notif', label: 'Pengingat & notifikasi', icon: <BellIcon /> },
  { value: 'plan', label: 'Langganan Apato', icon: <ReceiptBellIcon /> },
] as const;
export type SettingsTab = (typeof SETTINGS_TABS)[number]['value'];

export function SettingsNav({ active }: { active: SettingsTab }) {
  return (
    <nav className="snav" aria-label="Bagian pengaturan">
      {SETTINGS_TABS.map((t) => (
        <Link key={t.value} href={`${routes.settings}?tab=${t.value}`} className={cn('snl', t.value === active && 'snl--on')}
          aria-current={t.value === active ? 'page' : undefined}>
          {t.icon}{t.label}
        </Link>
      ))}
    </nav>
  );
}

export function ProfileSection({ account }: { account: Account }) {
  return (
    <>
      <Card as="section" className="stack">
        <div className="row"><Avatar name={account.name} /><SampleAction variant="soft" size="sm">Ganti foto</SampleAction></div>
        <div className="grid2">
          <TextField label="Nama" defaultValue={account.name} readOnly hint="Ubah nama segera hadir." />
          <TextField label="Email" defaultValue={account.email} readOnly hint="Terverifikasi" />
        </div>
      </Card>
      <Card as="section">
        <h2 className="h2">Keamanan</h2>
        <div className="srow">
          <div><b>Kata sandi</b><div className="cap">Kami kirim tautan ubah sandi ke email kamu.</div></div>
          <ButtonLink href={routes.forgotPassword} variant="soft" size="sm">Ubah sandi</ButtonLink>
        </div>
        <div className="srow">
          <div><b>Verifikasi 2 langkah</b><div className="cap">OTP WhatsApp atau aplikasi autentikator</div></div>
          <SampleAction size="sm">Aktifkan</SampleAction>
        </div>
      </Card>
      <Card as="section">
        <div className="row row--between"><h2 className="h2">Sesi aktif</h2><SampleAction variant="soft" size="sm">Keluar dari semua</SampleAction></div>
        <div className="srow"><div><b>Browser ini</b><div className="cap">Sesi ini</div></div><Chip><StatusDot status="paid" />Aktif</Chip></div>
        <p className="cap">Daftar perangkat lain menunggu dukungan server.</p>
      </Card>
    </>
  );
}

export function PropertySection({ items, activeId }: { items: { property: Property; dashboard: PropertyDashboard }[]; activeId?: string }) {
  const active = items.find((i) => i.property.id === activeId) ?? items[0];
  return (
    <>
      <PropertySettings key={active.property.id} property={active.property} dashboard={active.dashboard} />
    </>
  );
}

export function BillingSection({ userId, ownerName }: { userId: string; ownerName: string }) {
  return (
    <>
      <Card as="section" className="stack">
        <div className="row row--between"><h2 className="h2">Tagihan &amp; denda</h2><SampleBadge /></div>
        <div className="grid3">
          <SelectField label="Tanggal jatuh tempo" defaultValue="1"><option value="1">Tanggal 1</option><option value="in">Tanggal masuk</option></SelectField>
          <TextField label="Denda per hari" defaultValue="Rp 5.000" inputMode="numeric" />
          <TextField label="Masa tenggang" defaultValue="3 hari" />
        </div>
        <div>
          <ToggleRow title="Buat tagihan otomatis tiap bulan" description="Dibuat H-5 sebelum jatuh tempo" defaultChecked />
          <ToggleRow title="Tambah biaya listrik/air per kamar" description="Isi meteran saat membuat tagihan" />
        </div>
      </Card>
      <Card as="section" className="stack">
        <div className="row row--between"><h2 className="h2">Pembayaran otomatis</h2><SampleBadge /></div>
        <div className="pmg">
          {[
            { title: 'Virtual account', sub: 'Nomor unik per penyewa', logos: BANKS.map((b) => b.code) },
            { title: 'QRIS dinamis', sub: 'Semua bank & e-wallet', logos: METHOD_BRANDS.qr.map((b) => b.logo) },
            { title: 'E-wallet', sub: 'Bayar langsung dari aplikasi', logos: METHOD_BRANDS.ew.map((b) => b.logo) },
          ].map((m) => (
            <div key={m.title} className="pm">
              <div className="pm__text">
                <b>{m.title}</b><div className="cap">{m.sub}</div>
                <div className="pls">
                  {/* eslint-disable-next-line @next/next/no-img-element -- small static SVG logos */}
                  {m.logos.map((l) => <span key={l} className="lgc"><img src={`/logos/${l}.svg`} alt={l.toUpperCase()} /></span>)}
                </div>
              </div>
              <Toggle label={<span className="sr-only">{m.title}</span>} defaultChecked />
            </div>
          ))}
        </div>
      </Card>
      <PayoutSettings userId={userId} ownerName={ownerName} />
    </>
  );
}

export function NotifSection() {
  return (
    <>
      <Card as="section" className="stack">
        <div className="row row--between"><h2 className="h2">Pengingat WhatsApp ke penyewa</h2><SampleBadge /></div>
        <div className="row">
          <Checkbox label="H-3" defaultChecked /><Checkbox label="Hari H" defaultChecked /><Checkbox label="H+3 telat" defaultChecked /><Checkbox label="H+7 telat" />
        </div>
        <TextareaField label="Template pesan" rows={4}
          defaultValue="Halo {nama}, tagihan kamar {kamar} sebesar {jumlah} jatuh tempo {tanggal}. Bayar lewat tautan: {link}" />
        <div className="row">{['{nama}', '{kamar}', '{jumlah}', '{tanggal}', '{link}'].map((t) => <Chip key={t}>{t}</Chip>)}</div>
      </Card>
      <Card as="section">
        <h2 className="h2">Notifikasi untuk saya</h2>
        <ToggleRow title="Pembayaran diterima" description="Push & email" defaultChecked />
        <ToggleRow title="Tagihan telat" description="Push & WhatsApp" defaultChecked />
        <ToggleRow title="Laporan kerusakan baru" description="Push" defaultChecked />
        <ToggleRow title="Ringkasan mingguan" description="Email setiap Senin" />
      </Card>
    </>
  );
}

export function PlanSection({ account, propertyCount }: { account: Account; propertyCount: number }) {
  const { plan } = account;
  const usage = [
    { label: 'Properti', used: propertyCount, limit: MAX_PROPERTIES_PER_ACCOUNT },
    { label: 'Kamar', used: plan.rooms_used, limit: plan.room_limit },
  ];
  return (
    <>
      <section className="plan-hero">
        <Tag tone="accent">Paket aktif</Tag>
        <div className="plan-hero__name">{plan.name}{plan.is_trial && ' · masa coba'}</div>
        <div className="row">
          <ButtonLink href={routes.upgrade} variant="dark">Upgrade paket</ButtonLink>
        </div>
      </section>
      <Card as="section" className="stack">
        <h2 className="h2">Pemakaian</h2>
        {usage.map((u) => (
          <div key={u.label} className="stack plan-use">
            <div className="row row--between"><span>{u.label}</span><b>{u.used} / {u.limit}</b></div>
            <Meter percent={(u.used / u.limit) * 100} label={`${u.label} ${u.used} dari ${u.limit}`} tone={u.used >= u.limit ? 'danger' : undefined} />
          </div>
        ))}
      </Card>
      <Card as="section">
        <div className="row row--between"><h2 className="h2">Metode bayar &amp; invoice</h2><SampleBadge /></div>
        <p className="cap">Pembayaran langganan (Midtrans) dan riwayat invoice tampil di sini setelah tersedia.</p>
      </Card>
    </>
  );
}

