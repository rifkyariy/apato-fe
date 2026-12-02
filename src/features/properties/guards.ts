import 'server-only';

import { redirect } from 'next/navigation';

import { getPropertiesWithDashboards } from '@/infrastructure/container';
import { routes } from '@/lib/routes';

/** For in-shell pages that need a property: an account without one goes to the add-property wizard. */
export async function requireProperties() {
  const items = await getPropertiesWithDashboards();
  if (items.length === 0) redirect(routes.newProperty);
  return items;
}
