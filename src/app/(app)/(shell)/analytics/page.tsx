import { AnalyticsView } from '@/features/analytics/components/analytics-view';
import { requireProperties } from '@/features/properties/guards';

export const metadata = { title: 'Analitik · Apato' };

export default async function AnalyticsPage({ searchParams }: PageProps<'/analytics'>) {
  const [items, { property }] = await Promise.all([requireProperties(), searchParams]);
  const properties = items.map(({ property: p, dashboard: d }) => ({
    id: p.id, name: p.name, occupancy: d.occupancy_percent, rooms: d.total_rooms, occupied: d.occupied_rooms,
  }));
  const activeId = properties.some((p) => p.id === property) ? (property as string) : null;
  return <AnalyticsView properties={properties} activeId={activeId} />;
}
