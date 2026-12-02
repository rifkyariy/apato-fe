import type { FeedbackTone } from '@/components/ui';

export const authNotices = {
  logged_out: { display: 'toast', tone: 'success', message: 'Kamu sudah keluar. Sampai jumpa lagi!' },
  password_reset: {
    display: 'alert',
    tone: 'success',
    title: 'Kata sandi berhasil diubah',
    message: 'Silakan masuk dengan kata sandi baru.',
  },
  session_expired: {
    display: 'alert',
    tone: 'warning',
    title: 'Sesi berakhir',
    message: 'Silakan masuk kembali untuk melanjutkan.',
  },
} as const satisfies Record<string, { display: 'toast' | 'alert'; tone: FeedbackTone; title?: string; message: string }>;

export type AuthNotice = keyof typeof authNotices;

export function parseNotice(value: string | string[] | undefined): AuthNotice | undefined {
  return typeof value === 'string' && value in authNotices ? (value as AuthNotice) : undefined;
}
