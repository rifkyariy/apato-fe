'use client';

import { useState } from 'react';

import {
  Alert, Avatar, BellIcon, Button, Card, CardHeader, Checkbox, Chip, EmptyState, IconButton, NumberStepper,
  PasswordField, PlusIcon, RadioPillGroup, SegmentedControl, SelectField, Skeleton, Stat, StatusDot, Tabs, Tag,
  TextareaField, TextField, Tile, Toggle, Tooltip, useToast,
} from '@/components/ui';

export default function UiKitPage() {
  const toast = useToast();
  const [period, setPeriod] = useState<'month' | 'week' | 'day'>('month');
  const [tab, setTab] = useState<'profile' | 'security'>('profile');

  const row = { display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' } as const;
  const stack = { display: 'flex', flexDirection: 'column', gap: 16 } as const;

  return (
    <main style={{ maxWidth: 1080, margin: '0 auto', padding: 20, ...stack, gap: 20 }}>
      <h1 style={{ margin: 0, fontSize: 32, fontWeight: 600, letterSpacing: '-0.03em' }}>Apato UI kit</h1>

      <Card><CardHeader title="Button" caption="primary · dark · ghost · soft · danger · sm · lg · loading" />
        <div style={row}>
          <Button>Primary</Button><Button variant="dark">Dark</Button><Button variant="ghost" style={{ boxShadow: 'inset 0 0 0 1px var(--ap-line)' }}>Ghost</Button>
          <Button variant="soft">Soft</Button><Button variant="danger">Danger</Button><Button size="sm" icon={<PlusIcon />}>Kecil</Button>
          <Button size="lg">Besar</Button><Button loading>Memproses…</Button><Button disabled>Nonaktif</Button>
        </div>
      </Card>

      <Card><CardHeader title="IconButton & Tooltip" />
        <div style={row}>
          <IconButton label="Notifikasi" variant="soft" count={3}><BellIcon /></IconButton>
          <IconButton label="Disematkan" variant="active"><BellIcon /></IconButton>
          <IconButton label="Tambah" variant="subtle"><PlusIcon /></IconButton>
          <Tooltip tip="Apato Landlord"><Button variant="soft" size="sm">Arahkan ke sini</Button></Tooltip>
        </div>
      </Card>

      <Card><CardHeader title="Field" />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 16 }}>
          <TextField label="Nama" name="kit_name" placeholder="Sri Wahyuni" hint="Sesuai KTP." />
          <TextField label="Email" name="kit_email" defaultValue="salah@" error="Format email belum benar." />
          <PasswordField label="Kata sandi" name="kit_pw" />
          <SelectField label="Tipe kamar" name="kit_type"><option>Standar</option><option>Deluxe</option></SelectField>
          <TextareaField label="Catatan" name="kit_notes" placeholder="Opsional" />
          <div style={stack}>
            <Checkbox label="Kirim pengingat" defaultChecked />
            <Toggle label="Notifikasi WhatsApp" defaultChecked />
            <NumberStepper label="jumlah kamar" defaultValue={3} min={1} max={200} />
          </div>
        </div>
        <div style={{ marginTop: 16 }}>
          <RadioPillGroup legend="Urgensi" name="kit_urg" defaultValue="normal"
            options={[{ value: 'low', label: 'Rendah' }, { value: 'normal', label: 'Normal' }, { value: 'high', label: 'Mendesak' }]} />
        </div>
      </Card>

      <Card><CardHeader title="Alert (inline)" />
        <div style={stack}>
          <Alert title="Info">Tagihan bulan ini dibuat otomatis tanggal 1.</Alert>
          <Alert tone="success" title="Tersimpan">Data penyewa berhasil diperbarui.</Alert>
          <Alert tone="warning" title="Sisa kuota 2 kamar">Paket Starter maksimal 20 kamar.</Alert>
          <Alert tone="danger">Email atau kata sandi salah. Periksa lagi, atau atur ulang kata sandi.</Alert>
          <Alert tone="danger" solid title="3 tagihan terlambat">Kirim pengingat ke penyewa hari ini.</Alert>
        </div>
      </Card>

      <Card><CardHeader title="Toast" caption="Muncul di pojok kanan bawah, hilang setelah 5 detik (berhenti saat disorot)" />
        <div style={row}>
          <Button variant="soft" onClick={() => toast({ message: 'Laporan sedang disiapkan.' })}>Info</Button>
          <Button variant="soft" onClick={() => toast({ tone: 'success', title: 'Tersimpan', message: 'Kamar 101 ditambahkan.' })}>Sukses</Button>
          <Button variant="soft" onClick={() => toast({ tone: 'warning', message: 'Koneksi lambat, mencoba lagi…' })}>Peringatan</Button>
          <Button variant="soft" onClick={() => toast({ tone: 'danger', title: 'Gagal menyimpan', message: 'Coba lagi beberapa saat.' })}>Error</Button>
        </div>
      </Card>

      <Card><CardHeader title="Chip · Tag · StatusDot · Avatar" />
        <div style={row}>
          <Chip>Netral</Chip><Chip tone="primary">Dipilih</Chip><Chip tone="success">Lunas</Chip>
          <Chip tone="warning">Jatuh tempo</Chip><Chip tone="danger">Terlambat</Chip>
          <Tag>Baru</Tag><Tag tone="danger">3 terlambat</Tag><Tag tone="accent">PRO</Tag>
        </div>
        <div style={{ ...row, marginTop: 14, fontSize: 13 }}>
          <span style={row}><StatusDot status="paid" /> Lunas</span><span style={row}><StatusDot status="due" /> Jatuh tempo</span>
          <span style={row}><StatusDot status="late" /> Terlambat</span><span style={row}><StatusDot status="empty" /> Kosong</span>
          <span style={row}><StatusDot status="repair" /> Perbaikan</span>
          <Avatar name="Sri Wahyuni" /><Avatar name="Budi Santoso" size="sm" /><Avatar name="Kos Melati" square />
        </div>
      </Card>

      <Card><CardHeader title="SegmentedControl · Tabs" />
        <div style={stack}>
          <SegmentedControl label="Periode" tone="soft" value={period} onChange={setPeriod}
            options={[{ value: 'month', label: 'Bulan' }, { value: 'week', label: 'Minggu' }, { value: 'day', label: 'Hari' }]} />
          <Tabs label="Pengaturan" value={tab} onChange={setTab}
            options={[{ value: 'profile', label: 'Profil' }, { value: 'security', label: 'Keamanan' }]} />
        </div>
      </Card>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 20 }}>
        <Card><CardHeader title="Tile · Stat" /><Tile><Stat label="Kamar kosong" value="12" /></Tile></Card>
        <Card><CardHeader title="Skeleton" /><div style={stack}><Skeleton width="60%" /><Skeleton /><Skeleton width="40%" height={32} /></div></Card>
        <Card><EmptyState title="Belum ada penyewa" text="Tambahkan penyewa pertama untuk mulai mencatat tagihan." action={<Button size="sm">Tambah penyewa</Button>} /></Card>
      </div>
    </main>
  );
}
