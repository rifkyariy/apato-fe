import { connection } from 'next/server';

import { MAX_PROPERTIES_PER_ACCOUNT } from '@/domain/property';
import { AppShell } from '@/components/layout/app-shell';
import { ExitIcon, Logo } from '@/components/ui';
import { logoutAction } from '@/features/auth/actions';
import { requireVerifiedUser } from '@/features/auth/guards';
import { sampleDueSoon } from '@/features/dashboard/sample-data';
import { getPropertiesWithDashboards } from '@/infrastructure/container';
import { routes } from '@/lib/routes';
import { sample } from '@/lib/sample';

// Session + properties block the first entry; pages below stream behind their loading.tsx skeletons.
export const instant = false;

const daysUntil = (iso: string | null) => (iso ? Math.max(0, Math.ceil((new Date(iso).getTime() - Date.now()) / 86_400_000)) : null);

export default async function ShellLayout({ children }: LayoutProps<'/'>) {
  const [user, items] = await Promise.all([requireVerifiedUser(), getPropertiesWithDashboards()]);
  await connection(); // trial days left uses the current time

  if (items.length === 0) {
    return (
      <div className="shell-bare">
        <header className="shell-bare__top">
          <Logo href={routes.newProperty} />
          <form action={logoutAction}>
            <button type="submit" className="ap-btn ap-btn--ghost ap-btn--sm"><ExitIcon />Keluar</button>
          </form>
        </header>
        {children}
      </div>
    );
  }

  return (
    <AppShell
      user={{ name: user.name, email: user.email }}
      properties={items.map(({ property, dashboard }) => ({ id: property.id, name: property.name, rooms: dashboard.total_rooms }))}
      dockBadge={sample(sampleDueSoon).length}
      logoutAction={logoutAction}
      plan={{ name: user.plan.name, isTrial: user.plan.is_trial, roomLimit: user.plan.room_limit, roomsUsed: user.plan.rooms_used,
        trialDaysLeft: daysUntil(user.trial_ends_at), properties: items.length, maxProperties: MAX_PROPERTIES_PER_ACCOUNT }}
    >
      {children}
    </AppShell>
  );
}
