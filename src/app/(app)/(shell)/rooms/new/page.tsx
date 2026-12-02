import { requireVerifiedUser } from '@/features/auth/guards';
import { AddRooms } from '@/features/properties/components/add-rooms';
import { propertyPage } from '@/features/properties/property-page';
import { floorOf } from '@/features/rooms/room-view';
import { tenantService } from '@/infrastructure/container';
import { compareRoomNumbers } from '@/lib/format';
import { routes } from '@/lib/routes';

export const metadata = { title: 'Tambah kamar · Apato' };

export default async function AddRoomsPage({ searchParams }: PageProps<'/rooms/new'>) {
  const [{ active, tabs }, account] = await Promise.all([propertyPage(searchParams, routes.newRooms), requireVerifiedUser()]);
  const rooms = await tenantService.rooms(active.property.id);
  const numbers = rooms.map((r) => r.number).sort(compareRoomNumbers);
  const nextFloor = Math.max(0, ...numbers.map((n) => floorOf(n) ?? 0)) + 1;
  return <AddRooms key={active.property.id} tabs={tabs} propertyId={active.property.id} propertyName={active.property.name} existing={numbers}
    existingTypes={active.dashboard.room_types.map((t) => ({ id: t.id, name: t.name, price: t.price,
      numbers: numbers.filter((n) => rooms.some((r) => r.number === n && r.room_type_id === t.id)) }))} nextFloor={nextFloor}
    quota={{ left: Math.max(0, account.plan.room_limit - account.plan.rooms_used), limit: account.plan.room_limit, name: account.plan.name }} />;
}
