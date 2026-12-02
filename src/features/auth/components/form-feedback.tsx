'use client';

import { useEffect, useRef } from 'react';

import { Alert, useToast } from '@/components/ui';

import { authNotices, type AuthNotice } from '../notices';

export { FormError } from '@/components/form-error';

export function PageNotice({ notice, dismissed }: { notice?: AuthNotice; dismissed: boolean }) {
  const toast = useToast();
  const fired = useRef(false);
  const config = notice ? authNotices[notice] : undefined;

  useEffect(() => {
    if (config?.display === 'toast' && !fired.current) {
      fired.current = true;
      toast({ tone: config.tone, message: config.message });
    }
  }, [config, toast]);

  if (!config || config.display !== 'alert' || dismissed) {
    return null;
  }
  return <Alert tone={config.tone} title={config.title}>{config.message}</Alert>;
}
