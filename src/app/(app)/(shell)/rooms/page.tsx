import { propertyPage } from '@/features/properties/property-page';
import { RoomBoard } from '@/features/rooms/components/room-board';
import { roomNav } from '@/features/rooms/room-nav';
import { tenantService } from '@/infrastructure/container';
import { routes } from '@/lib/routes';

export const metadata = { title: 'Kamar · Apato' };

export default async function RoomsPage({ searchParams }: PageProps<'/rooms'>) {
  const { active, tabs } = await propertyPage(searchParams, routes.rooms);
  const { status, floor, room } = await searchParams;
  const [rooms, tenants] = await Promise.all([
    tenantService.rooms(active.property.id),
    tenantService.tenants({ status: 'active', propertyId: active.property.id }),
  ]);

  return (
    <RoomBoard
      key={active.property.id}
      tabs={tabs}
      nav={roomNav(active.property.id, routes.rooms)}
      propertyId={active.property.id}
      rooms={rooms}
      phones={Object.fromEntries(tenants.map((t) => [t.id, t.phone]))}
      initialFilter={typeof status === 'string' ? status : undefined}
      initialFloor={typeof floor === 'string' ? floor : undefined}
      initialRoom={typeof room === 'string' ? room : undefined}
    />
  );
}
