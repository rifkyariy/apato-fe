'use client';

import { useActionState } from 'react';

import { Alert, Button, MailIcon } from '@/components/ui';

import { resendVerificationAction } from '../actions';
import { formatCountdown, useCountdown } from '../use-countdown';

export function ResendVerification({ linkToken, initialCooldown = 0, label = 'Kirim ulang email' }: {
  linkToken?: string;
  initialCooldown?: number;
  label?: string;
}) {
  const [state, action, pending] = useActionState(resendVerificationAction, undefined);
  const cooldown = useCountdown(state, (s) => s?.retryAfter, initialCooldown);

  return (
    <>
      {state && (
        <Alert tone={state.ok ? 'success' : state.alreadyVerified ? 'info' : state.retryAfter ? 'warning' : 'danger'}>
          {state.message}
        </Alert>
      )}
      <form action={action}>
        {linkToken && <input type="hidden" name="token" value={linkToken} />}
        <Button type="submit" variant="soft" size="lg" block loading={pending} disabled={cooldown > 0}
          icon={<MailIcon />} aria-live="polite">
          {cooldown > 0 ? `${label} · ${formatCountdown(cooldown)}` : label}
        </Button>
      </form>
    </>
  );
}
