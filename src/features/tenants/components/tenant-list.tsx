import Link from 'next/link';

import { Avatar, ButtonLink, Card, CheckCircle2Icon, ChevronRightIcon, EmptyState, PlusIcon, Stat, UsersIcon, SampleBadge } from '@/components/ui';
import type { Tenant } from '@/domain/tenant';
import { samplePayState } from '@/features/rooms/room-view';
import { SAMPLE } from '@/lib/sample';
import { formatDate, formatPhone } from '@/lib/format';
import { routes } from '@/lib/routes';

import { PayBadge } from './pay-badge';
import { ProspectForm } from './prospect-form';

import './tenants.css';

export type TenantTab = 'active' | 'applications' | 'leaving' | 'history';
export const TENANT_TABS: { value: TenantTab; label: string; soon?: string }[] = [
  { value: 'active', label: 'Aktif' },
  { value: 'applications', label: 'Ajuan' },
  { value: 'leaving', label: 'Akan keluar', soon: 'Penyewa yang kontraknya akan berakhir akan muncul di sini.' },
  { value: 'history', label: 'Riwayat' },
];

export function TenantList({ tab, active, left, prospects, propertyId }: { tab: TenantTab; active: Tenant[]; left: Tenant[]; prospects: Tenant[]; propertyId: string }) {
  const rows = tab === 'active' ? active : tab === 'applications' ? prospects : left;
  const soon = TENANT_TABS.find((t) => t.value === tab)?.soon;

  return (
    <div className="tn">
      <div className="tn__head">
        <div className="ap-page-head">
          <h1 className="ap-page-title">Penyewa</h1>
          <span className="cap tn__lead">{active.length} aktif</span>
        </div>
        <div className="tn__actions">
          <button type="button" className="ap-btn ap-btn--ghost" disabled title="Impor CSV segera hadir">Impor CSV</button>
          <ButtonLink href={`${routes.tenants}?property=${propertyId}&panel=new`} scroll={false}><PlusIcon />Penyewa baru</ButtonLink>
        </div>
      </div>

      <div className="tn__stats">
        <Card><Stat label="Aktif" value={active.length} /></Card>
        <Card><Stat label={<>Bayar tepat waktu <SampleBadge /></>} value={SAMPLE ? '86%' : '–'} /></Card>
        <Card><Stat label={<>Portal aktif <span className="sample-badge">Segera</span></>} value={<>0<small> / {active.length}</small></>} /></Card>
        <Card className="tn__accent"><Stat label={<>Ajuan baru <span className="sample-badge">Segera</span></>} value={0} /></Card>
      </div>

      <Card as="section" className="tn__card" aria-label="Daftar penyewa">
        <nav className="ap-segmented ap-segmented--soft" aria-label="Kelompok penyewa">
          {TENANT_TABS.map((t) => (
            <Link key={t.value} href={`${routes.tenants}?property=${propertyId}&tab=${t.value}`} className="ap-segmented__item"
              aria-current={tab === t.value ? 'page' : undefined}>
              {t.label}
              {t.value === 'active' && <span className="ap-tag tn__count">{active.length}</span>}
            </Link>
          ))}
        </nav>

        {tab === 'applications' && <div className="tn__prospectBar"><span className="cap">Calon penyewa belum punya kamar. Buka detailnya untuk menempatkan ke kamar kosong.</span><ProspectForm /></div>}
        {soon ? (
          <EmptyState size="sm" icon={<CheckCircle2Icon />} title="Segera hadir" text={soon} />
        ) : rows.length === 0 ? (
          <EmptyState size="sm" icon={<UsersIcon />} title={tab === 'active' ? 'Belum ada penyewa' : tab === 'applications' ? 'Belum ada calon penyewa' : 'Belum ada riwayat'}
            text={tab === 'active' ? 'Check-in penyewa dari kamar kosong di halaman Kamar.' : tab === 'applications' ? 'Catat calon penyewa yang menunggu kamar kosong.' : 'Penyewa yang sudah keluar akan tercatat di sini.'} />
        ) : (
          <div className="tn__table">
            <div className="tn__row tn__row--head" aria-hidden="true">
              <span>NAMA</span><span>KAMAR</span><span>{tab === 'active' ? 'MASUK SEJAK' : 'STATUS'}</span>
              <span>STATUS BAYAR</span><span>PORTAL</span><span />
            </div>
            {rows.map((t) => {
              const stay = t.current_stay;
              return (
                <Link key={t.id} href={`${routes.tenants}/${t.id}`} className="tn__row">
                  <span className="tn__who">
                    <Avatar name={t.name} />
                    <span><b>{t.name}</b><span className="cap">{formatPhone(t.phone)}</span></span>
                  </span>
                  <b>{stay?.room?.number ?? '—'}</b>
                  <span>{stay ? formatDate(stay.check_in_date) : tab === 'applications' ? 'Belum punya kamar' : 'Sudah keluar'}</span>
                  <span>{stay?.room ? <PayBadge state={samplePayState(stay.room.id)} /> : <span className="cap">—</span>}</span>
                  <span className="cap">Belum diundang</span>
                  <ChevronRightIcon width={18} height={18} aria-hidden="true" className="tn__chev" />
                </Link>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
