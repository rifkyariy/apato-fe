import { Reports } from '@/features/finance/components/reports';
import { FinanceNav } from '@/features/finance/finance-nav';
import { requireVerifiedUser } from '@/features/auth/guards';
import { propertyPage } from '@/features/properties/property-page';
import { routes } from '@/lib/routes';

import '@/features/finance/components/finance.css';

export const metadata = { title: 'Laporan keuangan · Apato' };

export default async function ReportsPage({ searchParams }: PageProps<'/finance/reports'>) {
  const [{ items, active, tabs }, user] = await Promise.all([propertyPage(searchParams, routes.reports), requireVerifiedUser()]);
  return (
    <Reports tabs={tabs} nav={<FinanceNav propertyId={active.property.id} active={routes.reports} />} propertyName={active.property.name}
      properties={items.map((i) => i.property.name)} email={user.email} />
  );
}
