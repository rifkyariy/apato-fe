'use client';

import type { ReactNode } from 'react';

import { Button, type ButtonVariant } from './button';
import { useToast } from './toast';

/** Button for flows that have no backend yet: tells the user honestly that nothing was saved. */
export function SampleAction({ children, variant, size, block, message }: {
  children: ReactNode; variant?: ButtonVariant; size?: 'sm' | 'md'; block?: boolean; message?: string;
}) {
  const toast = useToast();
  return (
    <Button variant={variant} size={size} block={block}
      onClick={() => toast({ tone: 'warning', title: 'Segera hadir', message: message ?? 'Fitur ini belum tersambung ke server, jadi belum ada yang tersimpan.' })}>
      {children}
    </Button>
  );
}
