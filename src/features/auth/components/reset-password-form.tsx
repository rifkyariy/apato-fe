'use client';

import Link from 'next/link';
import { useActionState } from 'react';

import { Alert, Button, PasswordField } from '@/components/ui';
import { routes } from '@/lib/routes';

import { resetPasswordAction } from '../actions';
import { AuthLayout } from './auth-layout';
import { FormError } from './form-feedback';

export function ResetPasswordForm({ token, email }: { token: string; email: string }) {
  const [state, action, pending] = useActionState(resetPasswordAction, undefined);

  return (
    <AuthLayout title="Buat kata sandi baru" subtitle={<>Untuk akun <strong>{email}</strong></>}>
      <FormError state={state} title="Tautan tidak bisa dipakai"><Link href={routes.forgotPassword}>Minta tautan baru</Link></FormError>
      <form action={action} noValidate>
        <input type="hidden" name="token" value={token} />
        <input type="hidden" name="email" value={email} />
        <PasswordField label="Kata sandi baru" name="password" autoComplete="new-password" required minLength={8}
          hint="Minimal 8 karakter." error={state?.fields?.password} />
        <PasswordField label="Ulangi kata sandi baru" name="password_confirmation" autoComplete="new-password" required
          error={state?.fields?.password_confirmation} />
        <Button type="submit" size="lg" block loading={pending}>{pending ? 'Menyimpan…' : 'Simpan kata sandi'}</Button>
      </form>
    </AuthLayout>
  );
}

export function InvalidResetLink() {
  return (
    <AuthLayout title="Tautan tidak lengkap">
      <Alert tone="warning">Tautan atur ulang kata sandi rusak atau terpotong. Minta tautan baru untuk melanjutkan.</Alert>
      <Link href={routes.forgotPassword} className="ap-btn ap-btn--lg ap-btn--block">Minta tautan baru</Link>
    </AuthLayout>
  );
}
