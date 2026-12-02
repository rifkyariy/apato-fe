import { BillsBoard, type Bill } from '@/features/finance/components/bills-board';
import { FinanceNav } from '@/features/finance/finance-nav';
import { propertyPage } from '@/features/properties/property-page';
import { samplePayState } from '@/features/rooms/room-view';
import { tenantService } from '@/infrastructure/container';
import { compareRoomNumbers } from '@/lib/format';
import { routes } from '@/lib/routes';
import { SAMPLE } from '@/lib/sample';

import '@/features/finance/components/finance.css';

export const metadata = { title: 'Tagihan · Apato' };

const ORDER = { late: 0, due: 1, none: 2, paid: 2, repair: 2 };

export default async function BillsPage({ searchParams }: PageProps<'/finance/bills'>) {
  const { active, tabs } = await propertyPage(searchParams, routes.bills);
  const { panel } = await searchParams;
  const rooms = await tenantService.rooms(active.property.id);
  // Real tenants, rooms and rent; the payment status is sample data until a billing API exists.
  // No billing API yet: a new account has no bills (SAMPLE previews them from the real tenants).
  const bills: Bill[] = !SAMPLE ? [] : rooms
    .filter((r) => r.current_tenant)
    .map((r) => ({ roomId: r.id, room: r.number, tenant: r.current_tenant!.name, amount: r.room_type.price, state: samplePayState(r.id) }))
    .sort((a, b) => ORDER[a.state.kind] - ORDER[b.state.kind] || compareRoomNumbers(a.room, b.room));

  return (
    <BillsBoard key={active.property.id} tabs={tabs} nav={<FinanceNav propertyId={active.property.id} active={routes.bills} />}
      propertyName={active.property.name} bills={bills} initialPanel={typeof panel === 'string' ? panel : undefined} />
  );
}
