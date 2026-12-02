import { CashFlow } from '@/features/finance/components/cash-flow';
import { FinanceNav } from '@/features/finance/finance-nav';
import { propertyPage } from '@/features/properties/property-page';
import { tenantService } from '@/infrastructure/container';
import { compareRoomNumbers } from '@/lib/format';
import { routes } from '@/lib/routes';

import '@/features/finance/components/finance.css';

export const metadata = { title: 'Keuangan · Apato' };

export default async function FinancePage({ searchParams }: PageProps<'/finance'>) {
  const { active, tabs } = await propertyPage(searchParams, routes.finance);
  const rooms = await tenantService.rooms(active.property.id);
  return (
    <CashFlow tabs={tabs} nav={<FinanceNav propertyId={active.property.id} active={routes.finance} />} propertyName={active.property.name}
      roomNumbers={rooms.map((r) => r.number).sort(compareRoomNumbers)} />
  );
}
