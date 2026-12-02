'use client';

import Link from 'next/link';
import { useState } from 'react';

import { DockHead, SideDock } from '@/components/layout/app-shell';
import { BellIcon, ButtonLink, CheckIcon, cn, EmptyState, PageHead, SampleBadge, SegmentedControl, SettingsIcon, ToggleRow, Button } from '@/components/ui';
import { routes } from '@/lib/routes';
import { SAMPLE } from '@/lib/sample';

import { matchesFilter, NOTIF_FILTERS, NotifIcon, useNotifRead, type NotifFilter } from '../notif-parts';
import { SAMPLE_NOTIFS } from '../sample-data';

import './notifications.css';

export function NotificationsView() {
  const [filter, setFilter] = useState<NotifFilter>('all');
  const [open, setOpen] = useState<boolean | null>(null);
  const { unread, isUnread, markAll } = useNotifRead();
  const list = SAMPLE_NOTIFS.filter((n) => matchesFilter(n.cat, filter));

  return (
    <>
      <div className="dash">
        <PageHead tag="Semua properti" title="Notifikasi" lead={<>{unread.length} belum dibaca <SampleBadge /></>}
          actions={<>
            <Button variant="ghost" onClick={markAll} disabled={!unread.length}><CheckIcon />Tandai semua dibaca</Button>
            <ButtonLink variant="ghost" href={`${routes.settings}?tab=notif`}><SettingsIcon />Atur notifikasi</ButtonLink>
          </>} />

        <section className="ap-card stack">
          <SegmentedControl label="Kategori notifikasi" tone="soft" value={filter} onChange={setFilter} options={[...NOTIF_FILTERS]} />
          <div>
            {list.length === 0 && <EmptyState icon={<BellIcon />} title="Belum ada notifikasi"
              text="Kabar pembayaran masuk, tagihan telat, laporan kerusakan, dan ajuan sewa akan muncul di sini." />}
            {list.map((n, i) => (
              <div key={n.id}>
                {n.group !== list[i - 1]?.group && <div className="ngh">{n.group}</div>}
                <div className={cn('nrow', isUnread(n.id) && 'unread nrow--unread')}>
                  <NotifIcon cat={n.cat} />
                  <div className="nrow__text"><b>{n.title}</b><div className="cap">{n.sub}</div></div>
                  <span className="cap">{n.time}</span>
                  <Link href={n.href} className="ap-btn ap-btn--soft ap-btn--sm">{n.action}</Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <SideDock label="Ringkasan notifikasi" open={open}>
        <DockHead title="Minggu ini" onClose={() => setOpen(false)} />
        <div className="grid2">
          <div className="mini"><span className="cap">Pembayaran masuk</span><b>{SAMPLE ? 12 : 0}</b></div>
          <div className="mini"><span className="cap">Tagihan telat</span><b>{SAMPLE ? 3 : 0}</b></div>
          <div className="mini"><span className="cap">Laporan kerusakan</span><b>{SAMPLE ? 3 : 0}</b></div>
          <div className="mini"><span className="cap">Ajuan sewa</span><b>{SAMPLE ? 2 : 0}</b></div>
        </div>
        <div>
          <h2 className="h2">Kirim lewat</h2>
          <ToggleRow title="Notifikasi aplikasi" description="Semua kategori" defaultChecked />
          <ToggleRow title="WhatsApp" description="Telat bayar & perbaikan mendesak" defaultChecked />
          <ToggleRow title="Email" description="Ringkasan mingguan" />
        </div>
        <ButtonLink variant="dark" href={`${routes.settings}?tab=notif`}>Pengaturan lengkap</ButtonLink>
      </SideDock>
    </>
  );
}
