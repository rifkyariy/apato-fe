import Link from 'next/link';
import type { ReactNode } from 'react';

import { ArrowLeftIcon, Logo } from '@/components/ui';
import { routes } from '@/lib/routes';

import './onboarding.css';

export const ONBOARDING_STEPS = 5;

export function OnboardingLayout({ step, title, subtitle, back, wide, children }: {
  step: number;
  title: string;
  subtitle?: ReactNode;
  back?: { href: string; label?: string };

  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="onb">
      <header className="onb__top">
        <Logo href={routes.dashboard} />
      </header>
      <main className={wide ? 'onb__main onb__main--wide' : 'onb__main'}>
        {back && (
          <Link href={back.href} className="onb__back"><ArrowLeftIcon width={18} height={18} />{back.label ?? 'Kembali'}</Link>
        )}
        <div className="onb__progress" role="progressbar" aria-valuemin={1} aria-valuemax={ONBOARDING_STEPS} aria-valuenow={step}
          aria-label={`Langkah ${step} dari ${ONBOARDING_STEPS}`}>
          {Array.from({ length: ONBOARDING_STEPS }, (_, i) => <span key={i} className={i < step ? 'is-done' : undefined} />)}
        </div>
        <p className="onb__step">Langkah {step} dari {ONBOARDING_STEPS}</p>
        <h1 className="onb__title">{title}</h1>
        {subtitle && <p className="onb__subtitle">{subtitle}</p>}
        <div className="onb__content">{children}</div>
      </main>
    </div>
  );
}
