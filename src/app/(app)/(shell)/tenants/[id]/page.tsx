import { notFound } from 'next/navigation';

import { requireProperties } from '@/features/properties/guards';
import { TenantDetail } from '@/features/tenants/components/tenant-detail';
import { ApiError } from '@/infrastructure/http/api-client';
import { tenantService } from '@/infrastructure/container';

export const metadata = { title: 'Penyewa · Apato' };

export default async function TenantPage({ params }: PageProps<'/tenants/[id]'>) {
  const { id } = await params;
  const tenant = await tenantService.tenant(id).catch((e) => {
    if (e instanceof ApiError && e.status === 404) notFound();
    throw e;
  });
  const propertyId = tenant.current_stay?.property?.id;
  const emptyRooms = propertyId ? (await tenantService.rooms(propertyId)).filter((r) => !r.current_tenant) : [];
  // Calon penyewa (no stay ever): offer empty rooms across all properties.
  const places = !tenant.current_stay && !tenant.stays?.length
    ? await Promise.all((await requireProperties()).map(async ({ property }) => ({
      propertyId: property.id, propertyName: property.name,
      rooms: (await tenantService.rooms(property.id)).filter((r) => !r.current_tenant),
    })))
    : [];
  return <TenantDetail tenant={tenant} emptyRooms={emptyRooms} places={places} />;
}
