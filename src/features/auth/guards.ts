import 'server-only';

import { redirect } from 'next/navigation';

import type { Account } from '@/domain/auth';
import { getSessionState } from '@/infrastructure/container';
import { routes } from '@/lib/routes';

/** The real auth check (token validated via `/me`); proxy.ts only checks the cookie exists. */
export async function requireUser(): Promise<Account> {
  const session = await getSessionState();
  if (session.status === 'expired') {
    // Server Components can't delete cookies; the route handler does it.
    redirect(routes.sessionExpired);
  }
  if (session.status === 'anonymous') {
    redirect(routes.login);
  }
  return session.user;
}

export async function requireVerifiedUser(): Promise<Account> {
  const user = await requireUser();
  if (!user.email_verified) {
    redirect(routes.verifyEmail);
  }
  return user;
}

export async function optionalUser(): Promise<Account | null> {
  const session = await getSessionState();
  return session.status === 'authenticated' ? session.user : null;
}
