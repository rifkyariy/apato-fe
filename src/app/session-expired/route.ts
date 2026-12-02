import { NextResponse, type NextRequest } from 'next/server';

import { SESSION_COOKIE } from '@/infrastructure/auth/cookie-session-store';
import { routes } from '@/lib/routes';

/** Backend rejected the token: drop the cookie, otherwise proxy.ts keeps treating the user as logged in (redirect loop). */
export function GET(req: NextRequest) {
  const res = NextResponse.redirect(new URL(`${routes.login}?notice=session_expired`, req.nextUrl));
  res.cookies.delete(SESSION_COOKIE);
  return res;
}
