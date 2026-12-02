import 'server-only';

import type { VerifyEmailResult } from '@/domain/auth';
import { authService } from '@/infrastructure/container';
import { ApiError } from '@/infrastructure/http/api-client';

export async function verifyEmailLink(linkToken: string): Promise<VerifyEmailResult> {
  try {
    const { alreadyVerified, user } = await authService.verifyEmail(linkToken);
    return { status: 'verified', alreadyVerified, email: user.email };
  } catch (e) {
    if (!(e instanceof ApiError)) {
      throw e;
    }
    if (e.code === 'verification_link_expired') {
      const email = typeof e.meta.email === 'string' ? e.meta.email : undefined;
      return { status: 'expired', email, message: e.message };
    }
    return { status: 'invalid', message: e.message };
  }
}
