'use client';

import Link from 'next/link';
import { useActionState } from 'react';

import { Button, PasswordField, TextField } from '@/components/ui';
import { routes } from '@/lib/routes';

import { registerAction } from '../actions';
import { AuthLayout } from './auth-layout';
import { FormError } from './form-feedback';

export function RegisterForm() {
  const [state, action, pending] = useActionState(registerAction, undefined);
  const emailError = state?.fields?.email;

  return (
    <AuthLayout title="Buat akun Apato" footer={<>Sudah punya akun? <Link href={routes.login}>Masuk</Link></>}>
      <FormError state={state} />

      <form action={action} noValidate>
        <TextField label="Nama lengkap" name="name" autoComplete="name" required
          placeholder="Sri Wahyuni" defaultValue={state?.values?.name} error={state?.fields?.name} />
        <TextField label="Email" name="email" type="email" autoComplete="email" required
          placeholder="nama@email.com" defaultValue={state?.values?.email} error={emailError} />
        {emailError && (
          <p className="auth-note auth-note--start">
            Sudah pernah daftar? <Link href={routes.login}>Masuk</Link> atau <Link href={routes.forgotPassword}>atur ulang kata sandi</Link>.
          </p>
        )}
        <PasswordField label="Kata sandi" name="password" autoComplete="new-password" required minLength={8}
          hint="Minimal 8 karakter." error={state?.fields?.password} />
        <Button type="submit" size="lg" block loading={pending}>{pending ? 'Membuat akun…' : 'Buat akun'}</Button>
        <p className="auth-note">
          Dengan membuat akun, kamu menyetujui <Link href={routes.terms}>Syarat &amp; Ketentuan</Link> serta{' '}
          <Link href={routes.privacy}>Kebijakan Privasi</Link> kami.
        </p>
      </form>
    </AuthLayout>
  );
}
