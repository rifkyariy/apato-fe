import { connection } from 'next/server';

import { StatsDock } from '@/components/layout/app-shell';
import { PropertyTabs } from '@/components/layout/property-tabs';
import { MAX_PROPERTIES_PER_ACCOUNT } from '@/domain/property';
import { requireVerifiedUser } from '@/features/auth/guards';
import {
  ActionLists, DockContent, Hero, PropertyCards, SetupChecklist, StatCards,
} from '@/features/dashboard/components/dashboard-sections';
import { buildDashboard } from '@/features/dashboard/dashboard-model';
import { requireProperties } from '@/features/properties/guards';
import { RoomPlanCard } from '@/features/rooms/components/room-board';
import { tenantService } from '@/infrastructure/container';
import { routes } from '@/lib/routes';

import '@/features/dashboard/components/dashboard.css';

export const metadata = { title: 'Ringkasan · Apato' };

export default async function DashboardPage({ searchParams }: PageProps<'/dashboard'>) {
  await connection();
  const [account, items] = await Promise.all([requireVerifiedUser(), requireProperties()]);

  const { property } = await searchParams;
  const activeId = typeof property === 'string' && items.some((i) => i.property.id === property) ? property : null;
  const view = buildDashboard(items, activeId);
  const canAddProperty = items.length < MAX_PROPERTIES_PER_ACCOUNT;
  const rooms = activeId ? await tenantService.rooms(activeId) : [];
  const firstWithoutRooms = items.find((i) => i.dashboard.total_rooms === 0) ?? items[0];

  return (
    <>
      <div className="dash">
        <PropertyTabs properties={items.map((i) => i.property)} activeId={activeId} basePath={routes.dashboard} showAll canAdd={canAddProperty} />
        <SetupChecklist account={account} firstPropertyId={firstWithoutRooms.property.id}
          checkInPropertyId={items.find((i) => i.dashboard.vacant_rooms > 0)?.property.id} />
        <Hero label={view.single ? view.single.property.name : 'Ringkasan'} view={view}
          analyticsHref={activeId ? `${routes.analytics}?property=${activeId}` : routes.analytics} />
        <StatCards view={view} propertiesCount={items.length} />
        {view.single
          ? <RoomPlanCard propertyId={view.single.property.id} rooms={rooms} />
          : <PropertyCards view={view} canAddProperty={canAddProperty} />}
        <ActionLists view={view} />
      </div>
      <StatsDock>
        <DockContent view={view} />
      </StatsDock>
    </>
  );
}
