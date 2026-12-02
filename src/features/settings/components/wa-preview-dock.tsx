'use client';

import { useState } from 'react';

import { DockHead, SideDock } from '@/components/layout/app-shell';
import { SampleAction } from '@/components/ui';

export function WaPreviewDock({ propertyName }: { propertyName: string }) {
  const [open, setOpen] = useState<boolean | null>(null);
  return (
    <SideDock label="Pratinjau pesan WA" open={open}>
      <DockHead title="Pratinjau pesan WA" onClose={() => setOpen(false)} />
      <div className="wa">
        <span className="cap">Hari ini</span>
        <div className="bubble">
          Halo <b>Rina</b>, tagihan kamar <b>203</b> sebesar <b>Rp 1.250.000</b> jatuh tempo <b>1 Nov</b>. Bayar lewat tautan: <em>apato.id/b/…</em>
          <div className="cap">09.00</div>
        </div>
      </div>
      <div className="ap-tile cap">Dikirim dari nomor WhatsApp Business Apato atas nama {propertyName}.</div>
      <SampleAction variant="dark" block>Kirim tes ke nomor saya</SampleAction>
    </SideDock>
  );
}
