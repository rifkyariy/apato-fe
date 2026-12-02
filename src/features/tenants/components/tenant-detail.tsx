import Link from 'next/link';

import { Avatar, Card, CardHeader, Chip, StatusDot, Tag } from '@/components/ui';
import type { Room, Tenant } from '@/domain/tenant';
import { samplePayState } from '@/features/rooms/room-view';
import { formatDate, formatPhone, formatRupiah } from '@/lib/format';
import { routes } from '@/lib/routes';

import { CheckOutForm } from './check-out-form';
import { DeleteTenantButton, EditTenantForm, MoveRoomForm, PlaceTenantForm } from './stay-forms';
import { PayBadge } from './pay-badge';

import './tenants.css';

export function TenantDetail({ tenant, emptyRooms, places = [] }: {
  tenant: Tenant; emptyRooms: Room[]; places?: { propertyId: string; propertyName: string; rooms: Room[] }[];
}) {
  const stay = tenant.current_stay;
  const history = (tenant.stays ?? []).filter((s) => s.status === 'ended');
  const prospect = !stay && history.length === 0;

  return (
    <div className="td">
      <span className="td__crumb">
        <Link href={prospect ? `${routes.tenants}?tab=applications` : routes.tenants}>Penyewa</Link>{stay?.property && <> / {stay.property.name}</>} · {tenant.name}
      </span>
      <div className="td__head">
        <Avatar name={tenant.name} />
        <div>
          <h1 className="td__name">{tenant.name}</h1>
          <span className="cap">{stay ? `Kamar ${stay.room?.number} · sejak ${formatDate(stay.check_in_date)}` : prospect ? 'Calon penyewa · belum punya kamar' : 'Sudah tidak menghuni'}</span>
        </div>
        {stay?.room ? <PayBadge state={samplePayState(stay.room.id)} /> : <Tag>{prospect ? 'Calon' : 'Keluar'}</Tag>}
      </div>

      <div className="td__grid">
        <Card as="section" className="td__card">
          <CardHeader title="Data penyewa" />
          <div>
            <div className="kv"><span>WhatsApp</span><b>{formatPhone(tenant.phone)}</b></div>
            {stay && <div className="kv"><span>Sewa per bulan</span><b>{formatRupiah(stay.monthly_price)}</b></div>}
            <div className="kv"><span>Email</span><span className="sample-badge">Segera</span></div>
            <div className="kv"><span>KTP</span><span className="sample-badge">Segera</span></div>
            <div className="kv"><span>Kontrak</span><span className="sample-badge">Segera</span></div>
            <div className="kv"><span>Kontak darurat</span><span className="sample-badge">Segera</span></div>
          </div>
          <span className="cap">Catatan internal</span>
          <p className="td__notes">{tenant.notes || 'Belum ada catatan.'}</p>
          <EditTenantForm tenant={tenant} />
        </Card>

        <div className="td__card">
          <Card as="section" className="td__card">
            <CardHeader title="Riwayat tinggal" />
            {stay && (
              <div className="kv"><span><StatusDot status="paid" />Kamar {stay.room?.number} · {stay.property?.name}</span><b>{formatDate(stay.check_in_date)} – sekarang</b></div>
            )}
            {history.map((s) => (
              <div key={s.id} className="kv">
                <span>Kamar {s.room?.number} · {s.property?.name}</span>
                <b>{formatDate(s.check_in_date)} – {s.check_out_date ? formatDate(s.check_out_date) : '—'}</b>
              </div>
            ))}
            {prospect && (
              <>
                <span className="cap">Belum pernah menempati kamar.</span>
                <div className="row"><PlaceTenantForm tenantId={tenant.id} places={places} /><DeleteTenantButton tenant={tenant} /></div>
              </>
            )}
            {stay && (
              <div className="row">
                <MoveRoomForm stayId={stay.id} checkInDate={stay.check_in_date} rooms={emptyRooms} />
                <CheckOutForm stayId={stay.id} checkInDate={stay.check_in_date} />
              </div>
            )}
          </Card>
          <Card as="section" className="td__card">
            <CardHeader title="Riwayat bayar" action={<Chip tone="warning">Data contoh</Chip>} />
            <span className="cap">Riwayat pembayaran tampil di sini setelah fitur tagihan tersedia.</span>
          </Card>
        </div>
      </div>
    </div>
  );
}
