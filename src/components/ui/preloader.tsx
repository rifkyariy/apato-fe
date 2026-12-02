'use client';

import { useFormStatus } from 'react-dom';

import { cn } from './cn';

/** Apato logo mark with a soft pulse and a sliding bar. `overlay` covers the screen (login/logout); otherwise it fills its container. */
export function Preloader({ label = 'Memuat…', overlay }: { label?: string; overlay?: boolean }) {
  return (
    <div className={cn('ap-preload', overlay && 'ap-preload--overlay')} role="status" aria-live="polite">
      <div className="ap-preload__mark">
        <span className="ap-preload__ring" aria-hidden="true" />
        {/* eslint-disable-next-line @next/next/no-img-element -- small static SVG */}
        <img src="/apato-logo.svg" alt="" width={56} height={45} />
      </div>
      <span className="ap-preload__bar" aria-hidden="true"><i /></span>
      <span className="ap-preload__label">{label}</span>
    </div>
  );
}

/** Put inside a `<form>`: shows the full-screen preloader while that form's server action runs. */
export function FormPreloader({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return pending ? <Preloader overlay label={label} /> : null;
}
