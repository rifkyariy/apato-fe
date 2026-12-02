import Link from 'next/link';

import { Alert, ButtonLink, CheckCircleIcon, ErrorIcon, LogoutIcon, MailIcon, WarningIcon } from '@/components/ui';
import type { VerifyEmailResult } from '@/domain/auth';
import { routes } from '@/lib/routes';

import { logoutAction } from '../actions';
import { AuthLayout } from './auth-layout';
import { ChangeEmail } from './change-email';
import { ResendVerification } from './resend-verification';

function StatusIcon({ tone, children }: { tone: 'primary' | 'success' | 'warning' | 'danger'; children: React.ReactNode }) {
  return <div className={`verify-icon verify-icon--${tone}`} aria-hidden="true">{children}</div>;
}

export function VerifyEmailPending({ email, justSent }: { email: string; justSent: boolean }) {
  return (
    <AuthLayout
      icon={<StatusIcon tone="primary"><MailIcon /></StatusIcon>}
      title="Cek email kamu"
      subtitle={<>Kami mengirim tautan verifikasi ke <strong>{email}</strong>. Buka tautan itu untuk mengaktifkan akun dan memulai masa coba 30 hari.</>}
      footer={
        <form action={logoutAction} className="verify-switch">
          Bukan email kamu?{' '}
          <button type="submit" className="link-button"><LogoutIcon width={14} height={14} aria-hidden="true" /> Keluar dan daftar ulang</button>
        </form>
      }
    >
      <ul className="verify-tips">
        <li>Tautan berlaku <strong>60 menit</strong>.</li>
        <li>Tidak ada di kotak masuk? Cek folder <strong>Spam</strong> atau <strong>Promosi</strong>.</li>
        <li>Kirim ulang bisa dilakukan setiap 1 menit.</li>
      </ul>
      <ResendVerification initialCooldown={justSent ? 60 : 0} />
      <ChangeEmail email={email} />
    </AuthLayout>
  );
}

export function VerifyEmailResultView({ result, linkToken, loggedIn }: {
  result: VerifyEmailResult;
  linkToken: string;
  loggedIn: boolean;
}) {
  const next = loggedIn
    ? { href: routes.dashboard, label: 'Lanjut ke dasbor' }
    : { href: routes.login, label: 'Masuk ke Apato' };

  if (result.status === 'verified') {
    return (
      <AuthLayout
        icon={<StatusIcon tone="success"><CheckCircleIcon /></StatusIcon>}
        title={result.alreadyVerified ? 'Email sudah terverifikasi' : 'Email berhasil diverifikasi'}
        subtitle={result.alreadyVerified
          ? <>Akun <strong>{result.email}</strong> sudah aktif sebelumnya. Tidak ada yang perlu dilakukan lagi.</>
          : <>Akun <strong>{result.email}</strong> sudah aktif. Masa coba gratis 30 hari dimulai hari ini.</>}
      >
        <ButtonLink href={next.href} size="lg" block>{next.label}</ButtonLink>
      </AuthLayout>
    );
  }

  if (result.status === 'expired') {
    return (
      <AuthLayout
        icon={<StatusIcon tone="warning"><WarningIcon /></StatusIcon>}
        title="Tautan sudah kedaluwarsa"
        subtitle={result.email
          ? <>Tautan verifikasi untuk <strong>{result.email}</strong> hanya berlaku 60 menit. Kirim tautan baru, lalu buka email terbarunya.</>
          : 'Tautan verifikasi hanya berlaku 60 menit. Kirim tautan baru, lalu buka email terbarunya.'}
        footer={<>Sudah verifikasi di perangkat lain? <Link href={next.href}>{loggedIn ? 'Ke dasbor' : 'Masuk'}</Link></>}
      >
        <Alert tone="warning">Mengirim tautan baru akan membatalkan tautan lama.</Alert>
        <ResendVerification linkToken={linkToken} label="Kirim tautan baru" />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      icon={<StatusIcon tone="danger"><ErrorIcon /></StatusIcon>}
      title="Tautan tidak valid"
    >
      <Alert tone="danger">{result.message}</Alert>
      <ButtonLink href={loggedIn ? routes.verifyEmail : routes.login} size="lg" block>
        {loggedIn ? 'Kirim tautan baru' : 'Masuk untuk minta tautan baru'}
      </ButtonLink>
    </AuthLayout>
  );
}
