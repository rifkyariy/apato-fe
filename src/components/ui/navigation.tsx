'use client';

import type { ReactNode } from 'react';

import { cn } from './cn';

type Option<T extends string> = { value: T; label: ReactNode };

export function SegmentedControl<T extends string>({ label, options, value, onChange, tone = 'surface' }: {
  label: string;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  tone?: 'surface' | 'soft';
}) {
  return (
    <div className={cn('ap-segmented', tone === 'soft' && 'ap-segmented--soft')} role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" className="ap-segmented__item" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Tabs<T extends string>({ label, options, value, onChange }: {
  label: string;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="ap-tabs" role="tablist" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" role="tab" className="ap-tabs__item" aria-selected={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
