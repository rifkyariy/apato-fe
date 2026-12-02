import 'server-only';

import { cookies } from 'next/headers';

import type { SessionStore } from '@/domain/auth';

// The Sanctum token lives only in an httpOnly cookie; browser JS never sees it.
export const SESSION_COOKIE = 'ap_session';
const THIRTY_DAYS = 60 * 60 * 24 * 30;  // matches backend token lifetime

export const cookieSessionStore: SessionStore = {
  async get() {
    return (await cookies()).get(SESSION_COOKIE)?.value;
  },
  async set(token) {
    (await cookies()).set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: THIRTY_DAYS,
    });
  },
  async clear() {
    (await cookies()).delete(SESSION_COOKIE);
  },
};
