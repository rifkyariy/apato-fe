import type { ReactNode } from 'react';

import { ChartIcon, FloorPlanIcon, Logo, ReceiptBellIcon } from '@/components/ui';
import { routes } from '@/lib/routes';

import './auth.css';

export function AuthLayout({ icon, title, subtitle, children, footer }: {
  icon?: ReactNode;
  title: string;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="auth-page">
      <div className="auth-frame">
        <aside className="auth-brand ap-hatch" aria-hidden="true">
          <div className="auth-brand__mark">
            {/* eslint-disable-next-line @next/next/no-img-element -- static SVG */}
            <img src="/apato-logo.svg" alt="" width={56} height={45} />
          </div>
          <div>
            <p className="auth-brand__eyebrow">Untuk pemilik kos</p>
            <p className="auth-brand__headline">Kamar, penyewa, dan tagihan dalam satu tempat.</p>
          </div>
          <ul className="auth-brand__points">
            <li><span className="auth-brand__icon"><FloorPlanIcon /></span>Denah kamar dan status hunian</li>
            <li><span className="auth-brand__icon"><ReceiptBellIcon /></span>Tagihan dan pengingat bayar</li>
            <li><span className="auth-brand__icon"><ChartIcon /></span>Laporan keuangan bulanan</li>
          </ul>
        </aside>

        <main className="auth-panel">
          <header className="auth-panel__top">
            <Logo href={routes.login} />
          </header>
          <div className="auth-panel__body">
            {icon && <div className="auth-icon">{icon}</div>}
            <h1 className="auth-title">{title}</h1>
            {subtitle && <p className="auth-subtitle">{subtitle}</p>}
            <div className="auth-content">{children}</div>
          </div>
          {/* div, not p: footer may contain a <form>. */}
          {footer && <div className="auth-footer">{footer}</div>}
        </main>
      </div>
    </div>
  );
}
