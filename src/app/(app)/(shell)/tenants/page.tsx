import { PropertyTabs } from '@/components/layout/property-tabs';
import { MAX_PROPERTIES_PER_ACCOUNT } from '@/domain/property';
import { requireProperties } from '@/features/properties/guards';
import { TENANT_TABS, TenantList, type TenantTab } from '@/features/tenants/components/tenant-list';
import { NewTenantDock } from '@/features/tenants/components/new-tenant';
import { tenantService } from '@/infrastructure/container';
import { routes } from '@/lib/routes';

export const metadata = { title: 'Penyewa · Apato' };

export default async function TenantsPage({ searchParams }: PageProps<'/tenants'>) {
  const items = await requireProperties();
  const { property, tab, panel, room } = await searchParams;
  const active = items.find((i) => i.property.id === property) ?? items[0];
  const current = (TENANT_TABS.find((t) => t.value === tab)?.value ?? 'active') as TenantTab;
  const [activeTenants, left, prospects, rooms] = await Promise.all([
    tenantService.tenants({ status: 'active', propertyId: active.property.id }),
    current === 'history' ? tenantService.tenants({ status: 'left', propertyId: active.property.id }) : Promise.resolve([]),
    // Prospects have no stay, so they belong to no property: list them for the whole account.
    current === 'applications' ? tenantService.tenants({ status: 'unplaced' }) : Promise.resolve([]),
    panel === 'new' ? tenantService.rooms(active.property.id) : Promise.resolve([]),
  ]);

  return (
    <>
    <div className="dash">
      <PropertyTabs properties={items.map((i) => i.property)} activeId={active.property.id} basePath={routes.tenants}
        canAdd={items.length < MAX_PROPERTIES_PER_ACCOUNT} />
      <TenantList tab={current} active={activeTenants} left={left} prospects={prospects} propertyId={active.property.id} />
    </div>
    <NewTenantDock key={active.property.id} propertyId={active.property.id} rooms={rooms} open={panel === 'new'} roomId={typeof room === 'string' ? room : undefined} />
    </>
  );
}
