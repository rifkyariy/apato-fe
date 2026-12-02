'use client';

import Link from 'next/link';
import { useActionState } from 'react';

import { Button, PasswordField, TextField, Preloader } from '@/components/ui';
import { routes } from '@/lib/routes';

import { loginAction } from '../actions';
import type { AuthNotice } from '../notices';
import { AuthLayout } from './auth-layout';
import { FormError, PageNotice } from './form-feedback';

export function LoginForm({ notice }: { notice?: AuthNotice }) {
  const [state, action, pending] = useActionState(loginAction, undefined);

  return (
    <AuthLayout
      title="Masuk ke Apato"
      subtitle="Kelola kamar, penyewa, dan tagihan kos dari satu dasbor."
      footer={<>Belum punya akun? <Link href={routes.register}>Daftar gratis</Link></>}
    >
      <PageNotice notice={notice} dismissed={!!state} />
      <FormError state={state} />

      <form action={action} noValidate>
        <TextField label="Email" name="email" type="email" autoComplete="email" required
          placeholder="nama@email.com" defaultValue={state?.values?.email} error={state?.fields?.email} />
        <PasswordField label="Kata sandi" name="password" autoComplete="current-password" required
          error={state?.fields?.password} />
        <div className="auth-row auth-row--end">
          <Link href={routes.forgotPassword}>Lupa kata sandi?</Link>
        </div>
        <Button type="submit" size="lg" block loading={pending}>{pending ? 'Memproses…' : 'Masuk'}</Button>
      </form>
      {pending && <Preloader overlay label="Masuk ke Apato…" />}
    </AuthLayout>
  );
}
