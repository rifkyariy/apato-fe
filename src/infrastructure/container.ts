import 'server-only';

import { revalidatePath } from 'next/cache';
import { cache } from 'react';

import { createAuthService } from '@/application/auth/auth-service';
import { createPropertyService } from '@/application/property/property-service';
import { createTenantService } from '@/application/tenant/tenant-service';
import { apiAuthRepository } from '@/infrastructure/auth/api-auth-repository';
import { cookieSessionStore } from '@/infrastructure/auth/cookie-session-store';
import { ApiError } from '@/infrastructure/http/api-client';
import { apiPropertyRepository } from '@/infrastructure/property/api-property-repository';
import { apiTenantRepository } from '@/infrastructure/tenant/api-tenant-repository';

// Composition root: the only place concrete implementations are wired to use cases.
export const authService = createAuthService(apiAuthRepository, cookieSessionStore);
export const propertyService = createPropertyService(apiPropertyRepository, cookieSessionStore);
export const tenantService = createTenantService(apiTenantRepository, cookieSessionStore);

export const isUnauthorized = (e: unknown): boolean => e instanceof ApiError && e.status === 401;

// ponytail: in-process memo per session token, so a burst of navigations doesn't spend the API's 60 req/min
// budget on the same `/me` + property list. Ceiling: one server process (fine for one Node instance);
// move to a shared cache if this runs on several instances. `refreshAll()` drops it after every write.
const READ_TTL_MS = 15_000;
const readMemo = new Map<string, { at: number; value: Promise<unknown> }>();
async function memo<T>(name: string, load: () => Promise<T>): Promise<T> {
  const key = `${name}:${(await cookieSessionStore.get()) ?? '-'}`;
  const hit = readMemo.get(key);
  if (hit && performance.now() - hit.at < READ_TTL_MS) return hit.value as Promise<T>;
  const value = load();
  readMemo.set(key, { at: performance.now(), value });
  value.catch(() => readMemo.delete(key));
  return value;
}

/** Call after any write (instead of a bare `revalidatePath`): clears the read memo and the router cache. */
export function refreshAll(): void {
  readMemo.clear();
  revalidatePath('/', 'layout');
}

/** Cached per request so layout + page share one `/me` call, and memoised briefly across requests. */
export const getSessionState = cache(() => memo('me', () => authService.sessionState(isUnauthorized)));

/** Cached per request (shell sidebar and dashboard both need it), and memoised briefly across requests. */
export const getPropertiesWithDashboards = cache(() => memo('properties', () => propertyService.listWithDashboards()));
