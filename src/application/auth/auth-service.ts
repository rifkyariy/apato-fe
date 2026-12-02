import type { AuthRepository, SessionState, SessionStore, User } from '@/domain/auth';

export function createAuthService(repo: AuthRepository, session: SessionStore) {
  return {
    async register(input: { name: string; email: string; password: string }): Promise<User> {
      const { user, token } = await repo.register(input);
      await session.set(token);
      return user;
    },

    async login(email: string, password: string): Promise<User> {
      const { user, token } = await repo.login(email, password);
      await session.set(token);
      return user;
    },

    async logout(): Promise<void> {
      const token = await session.get();
      if (token) {
        // An expired token (401) or a down server still counts as logged out locally.
        await repo.logout(token).catch(() => undefined);
      }
      await session.clear();
    },

    requestPasswordReset(email: string): Promise<string> {
      return repo.requestPasswordReset(email);
    },

    resetPassword(input: { token: string; email: string; password: string }): Promise<string> {
      return repo.resetPassword(input);
    },

    verifyEmail(linkToken: string) {
      return repo.verifyEmail(linkToken);
    },

    async resendVerification(linkToken?: string) {
      return repo.resendVerification(linkToken ? { linkToken } : { sessionToken: await session.get() });
    },

    async changeEmail(email: string): Promise<void> {
      const token = await session.get();
      if (!token) throw new Error('No session');
      await repo.changeEmail(token, email);
    },

    async sessionState(isUnauthorized: (e: unknown) => boolean): Promise<SessionState> {
      const token = await session.get();
      if (!token) {
        return { status: 'anonymous' };
      }
      try {
        return { status: 'authenticated', user: await repo.me(token) };
      } catch (e) {
        if (isUnauthorized(e)) {
          return { status: 'expired' };
        }
        throw e;
      }
    },

    clearSession(): Promise<void> {
      return session.clear();
    },
  };
}

export type AuthService = ReturnType<typeof createAuthService>;
