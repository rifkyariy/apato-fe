'use client';

import { useState } from 'react';

import { DockHead, SideDock } from '@/components/layout/app-shell';
import {
  Avatar, Button, Card, CheckIcon, Checkbox, Chip, PageHead, PlusIcon, RadioPillGroup, SampleAction, SampleBadge, SelectField, Tag, TextField,
} from '@/components/ui';

import { sample } from '@/lib/sample';

import './team.css';

// ponytail: no team/roles API yet (BACKEND-GAPS.md); the owner is the real account, the others are design samples.
const SAMPLE_MEMBERS = sample([
  { name: 'Sari Rahma', email: 'sari.rahma@mail.com', role: 'Manajer', scope: 2 },
  { name: 'Arif Rahman', email: 'arif.r@mail.com', role: 'Penjaga', scope: 1 },
]);
const ACCESS: [string, boolean, boolean, boolean][] = [
  ['Lihat kamar & penyewa', true, true, true],
  ['Catat bayar & kirim pengingat', true, true, true],
  ['Kelola perbaikan', true, true, true],
  ['Keuangan & laporan', true, true, false],
  ['Ubah harga & kontrak', true, true, false],
  ['Kelola tim & langganan', true, false, false],
];

export function TeamView({ user, properties }: { user: { name: string; email: string }; properties: string[] }) {
  const [open, setOpen] = useState<boolean | null>(null);
  return (
    <>
      <div className="dash">
        <PageHead tag={`${SAMPLE_MEMBERS.length + 1} anggota`} title="Tim" lead="Siapa saja yang ikut mengelola, dan properti mana."
          actions={<Button onClick={() => setOpen(true)}><PlusIcon />Undang anggota</Button>} />

        <div className="memgrid">
          <Card className="mem">
            <div className="row row--between"><Avatar name={user.name} /><Tag>Pemilik</Tag></div>
            <div><b>{user.name}</b><div className="cap">{user.email}</div></div>
            <div className="row"><Tag>Semua properti</Tag></div>
          </Card>
          {SAMPLE_MEMBERS.length === 0 && (
            <button type="button" className="mem mem--invite" onClick={() => setOpen(true)}>
              <PlusIcon /><b>Undang anggota pertama</b>
              <span className="cap">Ajak manajer atau penjaga kos untuk ikut mencatat pembayaran dan perbaikan.</span>
            </button>
          )}
          {SAMPLE_MEMBERS.map((m) => (
            <Card key={m.email} className="mem">
              <div className="row row--between">
                <Avatar name={m.name} />
                <SelectField label={`Peran ${m.name}`} className="mem__role" defaultValue={m.role}>
                  <option>Manajer</option><option>Penjaga</option>
                </SelectField>
              </div>
              <div><b>{m.name}</b><div className="cap">{m.email}</div></div>
              <div className="row">{properties.slice(0, m.scope).map((p) => <Chip key={p}>{p}</Chip>)}<SampleBadge /></div>
            </Card>
          ))}
        </div>

        <section className="ap-card">
          <h2 className="h2">Peran &amp; akses</h2>
          <div className="tbl" style={{ '--cols': 'minmax(200px,2fr) repeat(3, minmax(90px,1fr))', '--min': '520px' } as React.CSSProperties}>
            <div className="trow trow--head"><span>FITUR</span><span className="prow__c">PEMILIK</span><span className="prow__c">MANAJER</span><span className="prow__c">PENJAGA</span></div>
            {ACCESS.map(([label, ...roles]) => (
              <div key={label} className="trow">
                <span>{label}</span>
                {roles.map((yes, i) => (
                  <span key={i} className={yes ? 'prow__c prow__yes' : 'prow__c prow__no'} aria-label={yes ? 'Boleh' : 'Tidak boleh'}>
                    {yes ? <CheckIcon width={18} height={18} /> : '—'}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </section>
      </div>

      <SideDock label="Undang anggota" open={open}>
        <DockHead title="Undang anggota" onClose={() => setOpen(false)} />
        <TextField label="Email" type="email" placeholder="nama@email.com" />
        <RadioPillGroup legend="Peran" name="role" defaultValue="manager"
          options={[{ value: 'manager', label: 'Manajer' }, { value: 'keeper', label: 'Penjaga' }]} />
        <fieldset className="ap-choice">
          <legend className="ap-field__label">Properti</legend>
          {properties.map((p, i) => <Checkbox key={p} label={p} defaultChecked={i === 0} />)}
        </fieldset>
        <div className="ap-tile cap">Undangan dikirim lewat email dan berlaku 7 hari.</div>
        <SampleAction variant="dark" block>Kirim undangan</SampleAction>
      </SideDock>
    </>
  );
}
