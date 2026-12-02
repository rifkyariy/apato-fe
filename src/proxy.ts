import { NextResponse, type NextRequest } from 'next/server';

import { devOnlyRoutes, guestOnlyRoutes, publicRoutes, routes } from '@/lib/routes';

// Optimistic check (cookie present?). Real validation is in features/auth/guards.ts.
const SESSION_COOKIE = 'ap_session';

const matches = (list: string[], pathname: string) =>
  list.some((r) => pathname === r || pathname.startsWith(`${r}/`));

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const loggedIn = req.cookies.has(SESSION_COOKIE);
  const go = (path: string) => NextResponse.redirect(new URL(path, req.nextUrl));

  if (process.env.NODE_ENV === 'production' && matches(devOnlyRoutes, pathname)) {
    return new NextResponse(null, { status: 404 });
  }
  if (pathname === routes.home) {
    return go(loggedIn ? routes.dashboard : routes.login);
  }
  if (matches(guestOnlyRoutes, pathname)) {
    return loggedIn ? go(routes.dashboard) : NextResponse.next();
  }
  if (matches(publicRoutes, pathname) || matches(devOnlyRoutes, pathname)) {
    return NextResponse.next();
  }
  return loggedIn ? NextResponse.next() : go(routes.login);
}

export const config = {
  matcher: ['/((?!_next/|.*\\.[\\w]+$).*)'],
};
