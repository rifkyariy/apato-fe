// `resetPassword` and `verifyEmail` must match backend config/rumatkos.php (frontend.*): email links use them.
export const routes = {
  home: '/',
  login: '/login',
  register: '/register',
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password',
  verifyEmail: '/verify-email',
  sessionExpired: '/session-expired',
  terms: '/terms',
  privacy: '/privacy',
  dashboard: '/dashboard',

  newProperty: '/properties/new',

  onboardingRooms: '/onboarding/rooms',
  rooms: '/rooms',
  roomCalendar: '/rooms/calendar',
  newRooms: '/rooms/new',
  tenants: '/tenants',
  maintenance: '/maintenance',
  finance: '/finance',
  bills: '/finance/bills',
  reports: '/finance/reports',
  annualReport: '/reports/annual',
  analytics: '/analytics',
  team: '/team',
  notifications: '/notifications',
  settings: '/settings',
  upgrade: '/settings/upgrade',
  uiKit: '/ui-kit',
} as const;

export const guestOnlyRoutes: string[] = [routes.login, routes.register, routes.forgotPassword, routes.resetPassword];

/** Everything not listed here requires a session (deny by default). */
export const publicRoutes: string[] = [
  ...guestOnlyRoutes,
  routes.verifyEmail,
  routes.sessionExpired,
  routes.terms,
  routes.privacy,
];

export const devOnlyRoutes: string[] = [routes.uiKit];
