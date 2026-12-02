import { redirect } from 'next/navigation';

import { requireUser, optionalUser } from '@/features/auth/guards';
import { VerifyEmailPending, VerifyEmailResultView } from '@/features/auth/components/verify-email-views';
import { verifyEmailLink } from '@/features/auth/verify-email';
import { routes } from '@/lib/routes';

export const instant = false;
export const metadata = { title: 'Verifikasi email · Apato' };

export default async function VerifyEmailPage({ searchParams }: PageProps<'/verify-email'>) {
  const { token, sent } = await searchParams;

  if (typeof token === 'string' && token) {
    const result = await verifyEmailLink(token);
    return <VerifyEmailResultView result={result} linkToken={token} loggedIn={!!(await optionalUser())} />;
  }

  const user = await requireUser();
  if (user.email_verified) {
    redirect(routes.dashboard);
  }
  return <VerifyEmailPending email={user.email} justSent={sent === '1'} />;
}
