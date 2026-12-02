'use server';

import { tenantService } from '@/infrastructure/container';

export type SearchHit = { id: string; label: string; sub: string; href: string };

// ponytail: tenants only (the API has `q` for tenants); rooms/bills join when a search endpoint exists (BACKEND-GAPS.md).
export async function searchAction(query: string): Promise<SearchHit[]> {
  const q = query.trim();
  if (q.length < 2) return [];
  const tenants = await tenantService.tenants({ q });
  return tenants.slice(0, 6).map((t) => ({
    id: t.id,
    label: t.name,
    sub: t.current_stay ? `Kamar ${t.current_stay.room?.number ?? '–'} · ${t.current_stay.property?.name ?? ''}` : 'Sudah keluar',
    href: `/tenants/${t.id}`,
  }));
}
