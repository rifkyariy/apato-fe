'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';

import { Button, MailIcon, TextField } from '@/components/ui';
import { routes } from '@/lib/routes';

import { forgotPasswordAction } from '../actions';
import { formatCountdown, useCountdown } from '../use-countdown';
import { AuthLayout } from './auth-layout';
import { FormError } from './form-feedback';

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(forgotPasswordAction, undefined);
  const cooldown = useCountdown(state, (s) => s?.retryAfter);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [seen, setSeen] = useState(state);
  if (state !== seen) {
    setSeen(state);
    if (state?.ok && state.values?.email) {
      setSentTo(state.values.email);
    }
  }

  if (sentTo) {
    return (
      <AuthLayout
        icon={<div className="verify-icon verify-icon--primary" aria-hidden="true"><MailIcon /></div>}
        title="Cek email kamu"
        // Deliberately doesn't confirm the email exists (prevents account enumeration).
        subtitle={<>Kalau <strong>{sentTo}</strong> terdaftar, tautan untuk membuat kata sandi baru sudah kami kirim ke sana.</>}
        footer={<>Ingat kata sandinya? <Link href={routes.login}>Masuk</Link></>}
      >
        <ul className="verify-tips">
          <li>Tautan berlaku <strong>60 menit</strong>.</li>
          <li>Tidak ada di kotak masuk? Cek folder <strong>Spam</strong> atau <strong>Promosi</strong>.</li>
        </ul>

        <FormError state={state} />
        <form action={action}>
          <input type="hidden" name="email" value={sentTo} />
          <Button type="submit" variant="soft" size="lg" block loading={pending} disabled={cooldown > 0} icon={<MailIcon />}>
            {cooldown > 0 ? `Kirim ulang tautan · ${formatCountdown(cooldown)}` : 'Kirim ulang tautan'}
          </Button>
        </form>
        <p className="auth-note">
          Salah ketik email?{' '}
          <button type="button" className="link-button" onClick={() => setSentTo(null)}>Ganti email</button>
        </p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Lupa kata sandi?"
      subtitle="Masukkan email akunmu. Kami kirim tautan untuk membuat kata sandi baru."
      footer={<>Ingat kata sandinya? <Link href={routes.login}>Masuk</Link></>}
    >
      <FormError state={state} />
      <form action={action} noValidate>
        <TextField label="Email" name="email" type="email" autoComplete="email" required
          placeholder="nama@email.com" defaultValue={state?.values?.email} error={state?.fields?.email} />
        <Button type="submit" size="lg" block loading={pending}>{pending ? 'Mengirim…' : 'Kirim tautan'}</Button>
      </form>
    </AuthLayout>
  );
}
