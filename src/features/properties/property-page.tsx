import 'server-only';

import { PropertyTabs } from '@/components/layout/property-tabs';
import { MAX_PROPERTIES_PER_ACCOUNT } from '@/domain/property';

import { requireProperties } from './guards';

/** Shared setup for per-property pages: the account's properties, the one in `?property=`, and the tabs. */
export async function propertyPage(searchParams: Promise<Record<string, string | string[] | undefined>>, basePath: string) {
  const items = await requireProperties();
  const { property } = await searchParams;
  const active = items.find((i) => i.property.id === property) ?? items[0];
  return {
    items,
    active,
    tabs: <PropertyTabs properties={items.map((i) => i.property)} activeId={active.property.id} basePath={basePath}
      canAdd={items.length < MAX_PROPERTIES_PER_ACCOUNT} />,
  };
}
