'use server';

import { redirect } from 'next/navigation';

import type { FormState, ResendState } from '@/domain/auth';
import { authService, refreshAll } from '@/infrastructure/container';
import { ApiError } from '@/infrastructure/http/api-client';
import { routes } from '@/lib/routes';

const text = (form: FormData, key: string): string => String(form.get(key) ?? '').trim();
const raw = (form: FormData, key: string): string => String(form.get(key) ?? '');

function toFormState(e: unknown, values: Record<string, string>): FormState {
  if (e instanceof ApiError) {
    return { message: e.message, fields: e.fields, values, retryAfter: e.retryAfter };
  }
  throw e;
}

export async function loginAction(_: FormState, form: FormData): Promise<FormState> {
  const email = text(form, 'email');
  let verified: boolean;
  try {
    verified = (await authService.login(email, raw(form, 'password'))).email_verified;
  } catch (e) {
    return toFormState(e, { email });
  }
  refreshAll();  // session changed: drop the previous session's cached pages
  redirect(verified ? routes.dashboard : routes.verifyEmail);
}

export async function registerAction(_: FormState, form: FormData): Promise<FormState> {
  const name = text(form, 'name');
  const email = text(form, 'email');
  try {
    await authService.register({ name, email, password: raw(form, 'password') });
  } catch (e) {
    return toFormState(e, { name, email });
  }
  refreshAll();  // session changed: drop the previous session's cached pages
  redirect(`${routes.verifyEmail}?sent=1`);
}

export async function resendVerificationAction(_: ResendState, form: FormData): Promise<ResendState> {
  const linkToken = text(form, 'token') || undefined;
  try {
    const { retryAfter } = await authService.resendVerification(linkToken);
    return { ok: true, message: 'Tautan verifikasi baru sudah dikirim. Cek kotak masuk atau folder spam.', retryAfter };
  } catch (e) {
    if (e instanceof ApiError) {
      return {
        ok: false,
        message: e.message,
        retryAfter: e.retryAfter,
        alreadyVerified: e.code === 'email_already_verified',
      };
    }
    throw e;
  }
}

export async function changeEmailAction(_: FormState, form: FormData): Promise<FormState> {
  const email = text(form, 'email');
  try {
    await authService.changeEmail(email);
  } catch (e) {
    return toFormState(e, { email });
  }
  refreshAll();
  redirect(`${routes.verifyEmail}?sent=1`);
}

export async function logoutAction(): Promise<void> {
  await authService.logout();
  refreshAll();  // session changed: drop the previous session's cached pages
  redirect(`${routes.login}?notice=logged_out`);
}

export async function forgotPasswordAction(_: FormState, form: FormData): Promise<FormState> {
  const email = text(form, 'email');
  try {
    return { ok: true, message: await authService.requestPasswordReset(email), values: { email }, retryAfter: 60 };
  } catch (e) {
    return toFormState(e, { email });
  }
}

export async function resetPasswordAction(_: FormState, form: FormData): Promise<FormState> {
  const password = raw(form, 'password');
  if (password !== raw(form, 'password_confirmation')) {
    return { fields: { password_confirmation: 'Konfirmasi kata sandi tidak sama.' } };
  }
  try {
    await authService.resetPassword({ token: text(form, 'token'), email: text(form, 'email'), password });
  } catch (e) {
    return toFormState(e, {});
  }
  redirect(`${routes.login}?notice=password_reset`);
}
