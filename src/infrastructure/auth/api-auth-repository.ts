import 'server-only';

import type { Account, AuthRepository, User } from '@/domain/auth';
import { apiRequest } from '@/infrastructure/http/api-client';

export const apiAuthRepository: AuthRepository = {
  async register(input) {
    const { data } = await apiRequest<{ data: { user: User; token: string } }>('/auth/register', {
      method: 'POST',
      body: input,
    });
    return data;
  },

  async login(email, password) {
    const { data } = await apiRequest<{ data: { user: User; token: string } }>('/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    return data;
  },

  async logout(token) {
    await apiRequest('/auth/logout', { method: 'POST', token });
  },

  async requestPasswordReset(email) {
    const { data } = await apiRequest<{ data: { message: string } }>('/auth/password/forgot', {
      method: 'POST',
      body: { email },
    });
    return data.message;
  },

  async resetPassword(input) {
    const { data } = await apiRequest<{ data: { message: string } }>('/auth/password/reset', {
      method: 'POST',
      body: input,
    });
    return data.message;
  },

  async verifyEmail(linkToken) {
    const { data } = await apiRequest<{ data: { already_verified: boolean; user: User } }>('/auth/email/verify', {
      method: 'POST',
      body: { token: linkToken },
    });
    return { alreadyVerified: data.already_verified, user: data.user };
  },

  async resendVerification({ sessionToken, linkToken }) {
    const { data } = await apiRequest<{ data: { retry_after: number } }>('/auth/email/resend', {
      method: 'POST',
      token: sessionToken,
      body: linkToken ? { token: linkToken } : {},
    });
    return { retryAfter: data.retry_after };
  },

  async changeEmail(token, email) {
    await apiRequest('/auth/email', { method: 'PATCH', token, body: { email } });
  },

  async me(token) {
    const { data } = await apiRequest<{ data: Account }>('/me', { token });
    return data;
  },
};
