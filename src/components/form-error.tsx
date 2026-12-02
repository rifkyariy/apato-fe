import type { ReactNode } from 'react';

import { Alert } from '@/components/ui';
import type { FormState } from '@/domain/form';

export function FormError({ state, title, children }: { state: FormState; title?: string; children?: ReactNode }) {
  const hasFieldErrors = Object.keys(state?.fields ?? {}).length > 0;
  if (!state?.message || state.ok || hasFieldErrors) {
    return null;
  }
  return (
    <Alert tone="danger" title={title}>
      {state.message} {children}
    </Alert>
  );
}
