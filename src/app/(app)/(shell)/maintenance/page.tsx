import { MaintenanceBoard } from '@/features/maintenance/components/maintenance-board';
import { propertyPage } from '@/features/properties/property-page';
import { tenantService } from '@/infrastructure/container';
import { compareRoomNumbers } from '@/lib/format';
import { routes } from '@/lib/routes';

export const metadata = { title: 'Perbaikan · Apato' };

export default async function MaintenancePage({ searchParams }: PageProps<'/maintenance'>) {
  const { items, active, tabs } = await propertyPage(searchParams, routes.maintenance);
  const { panel } = await searchParams;
  const rooms = await tenantService.rooms(active.property.id);
  return (
    <MaintenanceBoard key={active.property.id} tabs={tabs} propertyName={active.property.name}
      properties={[active.property.name, ...items.filter((i) => i !== active).map((i) => i.property.name)]}
      roomNumbers={rooms.map((r) => r.number).sort(compareRoomNumbers)} initialPanel={typeof panel === 'string' ? panel : undefined} />
  );
}
