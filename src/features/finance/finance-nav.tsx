import { NavTabs } from '@/components/ui';
import { routes } from '@/lib/routes';

export function FinanceNav({ propertyId, active }: { propertyId: string; active: string }) {
  const q = `?property=${propertyId}`;
  return (
    <NavTabs label="Bagian keuangan" active={active + q} items={[
      { href: routes.finance + q, label: 'Arus kas' },
      { href: routes.bills + q, label: 'Tagihan' },
      { href: routes.reports + q, label: 'Laporan' },
    ]} />
  );
}
