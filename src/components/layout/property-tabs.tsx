import Link from 'next/link';

import { cn, LayoutIcon, PlusIcon } from '@/components/ui';
import { areaOf } from '@/features/dashboard/dashboard-model';
import { initials, propertyAvatarClass } from '@/lib/property-avatar';
import { routes } from '@/lib/routes';

/** Property tabs (design `.ptabs`) shared by every in-shell page; `basePath` is the page they switch. */
export function PropertyTabs({ properties, activeId, basePath, showAll, canAdd, adding }: {
  properties: { id: string; name: string; address?: string }[];
  activeId: string | null;
  basePath: string;
  showAll?: boolean;
  canAdd: boolean;
  adding?: boolean;
}) {
  return (
    <nav className="ptabs" aria-label="Pilih properti">
      {showAll && (
        <Link href={basePath} className={cn('ptab', !activeId && !adding && 'ptab--on')} aria-current={!activeId && !adding ? 'page' : undefined}>
          <span className="pav" aria-hidden="true"><LayoutIcon width={14} height={14} /></span>Semua properti
        </Link>
      )}
      {properties.map((p, i) => {
        const on = p.id === activeId;
        return (
          <Link key={p.id} href={`${basePath}${basePath.includes('?') ? '&' : '?'}property=${p.id}`} className={cn('ptab', on && 'ptab--on')}
            aria-current={on ? 'page' : undefined}>
            <span className={cn('pav', propertyAvatarClass(i))} aria-hidden="true">{initials(p.name)}</span>
            {p.name}
            {p.address && <span className="ptab__sub">{areaOf(p.address)}</span>}
          </Link>
        );
      })}
      {canAdd && (
        <Link href={routes.newProperty} className={cn('ptab ptab--add', adding && 'ptab--on')} aria-current={adding ? 'page' : undefined}
          aria-label="Tambah properti" title="Tambah properti">
          <PlusIcon width={18} height={18} />
        </Link>
      )}
    </nav>
  );
}
