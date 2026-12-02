import { propertyPage } from '@/features/properties/property-page';
import { RoomCalendar } from '@/features/rooms/components/room-calendar';
import { roomNav } from '@/features/rooms/room-nav';
import { tenantService } from '@/infrastructure/container';
import { routes } from '@/lib/routes';

export const metadata = { title: 'Kalender kamar · Apato' };

export default async function RoomCalendarPage({ searchParams }: PageProps<'/rooms/calendar'>) {
  const { active, tabs } = await propertyPage(searchParams, routes.roomCalendar);
  const [rooms, tenants] = await Promise.all([
    tenantService.rooms(active.property.id), tenantService.tenants({ status: 'active', propertyId: active.property.id }),
  ]);
  return <RoomCalendar key={active.property.id} tabs={tabs} nav={roomNav(active.property.id, routes.roomCalendar)} rooms={rooms}
    propertyId={active.property.id} phones={Object.fromEntries(tenants.map((t) => [t.id, t.phone]))} />;
}
