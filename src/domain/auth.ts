export type User = {
  id: string;
  name: string;
  email: string;
  email_verified: boolean;
  email_verified_at: string | null;
  trial_ends_at: string | null;
  created_at: string;
};

export type { FieldErrors, FormState } from './form';

export type Plan = { name: string; is_trial: boolean; room_limit: number; rooms_used: number };

export type Onboarding = {
  email_verified: boolean;
  has_property: boolean;
  has_rooms: boolean;
  has_checked_in_tenant: boolean;
  properties_count: number;
  rooms_count: number;
};

export type Account = User & { plan: Plan; onboarding: Onboarding };

export interface AuthRepository {
  register(input: { name: string; email: string; password: string }): Promise<{ user: User; token: string }>;
  login(email: string, password: string): Promise<{ user: User; token: string }>;
  logout(token: string): Promise<void>;
  requestPasswordReset(email: string): Promise<string>;
  resetPassword(input: { token: string; email: string; password: string }): Promise<string>;
  me(token: string): Promise<Account>;
  verifyEmail(linkToken: string): Promise<{ alreadyVerified: boolean; user: User }>;

  resendVerification(auth: { sessionToken?: string; linkToken?: string }): Promise<{ retryAfter: number }>;
  changeEmail(token: string, email: string): Promise<void>;
}

export type SessionState =
  | { status: 'anonymous' }
  | { status: 'expired' }
  | { status: 'authenticated'; user: Account };

export type VerifyEmailResult =
  | { status: 'verified'; alreadyVerified: boolean; email: string }
  | { status: 'expired'; email?: string; message: string }
  | { status: 'invalid'; message: string };

export type ResendState =
  | { ok: true; message: string; retryAfter: number }
  | { ok: false; message: string; retryAfter?: number; alreadyVerified?: boolean }
  | undefined;

export interface SessionStore {
  get(): Promise<string | undefined>;
  set(token: string): Promise<void>;
  clear(): Promise<void>;
}
