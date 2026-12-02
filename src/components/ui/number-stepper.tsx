'use client';

import { useState } from 'react';

import { cn } from './cn';
import { MinusIcon, PlusIcon } from './icons';

export function NumberStepper({ label, name, value, defaultValue = 0, min = 0, max = Infinity, onChange, size = 'md' }: {
  label: string;
  name?: string;
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  onChange?: (value: number) => void;
  size?: 'sm' | 'md';
}) {
  const [own, setOwn] = useState(defaultValue);
  const current = value ?? own;
  const set = (next: number) => {
    const clamped = Math.min(max, Math.max(min, next));
    setOwn(clamped);
    onChange?.(clamped);
  };

  return (
    <div className={cn('ap-stepper', size === 'sm' && 'ap-stepper--sm')} role="group" aria-label={label}>
      <button type="button" onClick={() => set(current - 1)} disabled={current <= min} aria-label={`Kurangi ${label}`}>
        <MinusIcon width={16} height={16} />
      </button>
      <output aria-live="polite">{current}</output>
      <button type="button" onClick={() => set(current + 1)} disabled={current >= max} aria-label={`Tambah ${label}`}>
        <PlusIcon width={16} height={16} />
      </button>
      {name && <input type="hidden" name={name} value={current} />}
    </div>
  );
}
