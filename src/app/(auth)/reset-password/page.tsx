import { InvalidResetLink, ResetPasswordForm } from '@/features/auth/components/reset-password-form';

export const instant = false;
export const metadata = { title: 'Atur ulang kata sandi · Apato' };

export default async function ResetPasswordPage({ searchParams }: PageProps<'/reset-password'>) {
  const { token, email } = await searchParams;
  if (typeof token !== 'string' || typeof email !== 'string') {
    return <InvalidResetLink />;
  }
  return <ResetPasswordForm token={token} email={email} />;
}
