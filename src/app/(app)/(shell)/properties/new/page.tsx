import { redirect } from 'next/navigation';

import { MAX_PROPERTIES_PER_ACCOUNT } from '@/domain/property';
import { requireVerifiedUser } from '@/features/auth/guards';
import { PropertyTabs } from '@/components/layout/property-tabs';
import { NewPropertyWizard } from '@/features/properties/components/new-property-wizard';
import { getPropertiesWithDashboards } from '@/infrastructure/container';
import { routes } from '@/lib/routes';

export const metadata = { title: 'Tambah properti · Apato' };

export default async function NewPropertyPage() {
  const [user, items] = await Promise.all([requireVerifiedUser(), getPropertiesWithDashboards()]);
  if (items.length >= MAX_PROPERTIES_PER_ACCOUNT) {
    redirect(routes.dashboard);
  }

  return (
    <div className="dash">
      {items.length > 0 && <PropertyTabs properties={items.map((i) => i.property)} activeId={null} basePath={routes.dashboard} showAll canAdd adding />}
      <NewPropertyWizard owner={{ id: user.id, name: user.name }} canCancel={items.length > 0} />
    </div>
  );
}
