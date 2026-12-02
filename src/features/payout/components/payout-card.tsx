import { BrandLogo } from '@/components/ui';
import { bankName, type BankCode } from '@/lib/payment-brands';

import { maskedNumber } from '../payout-account';

import './payout.css';

/** Dark payout card (design `.bcard2`), used in the wizard preview and on Pengaturan. */
export function PayoutCard({ bank, holder, last4, scope, compact }: {
  bank?: BankCode;
  holder: string;
  last4?: string;
  /** Bottom line, e.g. property name or "SEMUA PROPERTI". */
  scope: string;
  compact?: boolean;
}) {
  return (
    <div className={compact ? 'payout-card payout-card--compact' : 'payout-card'}>
      <div className="payout-card__row">
        <span className="payout-card__brand">
          {/* eslint-disable-next-line @next/next/no-img-element -- small static SVG */}
          <img src="/apato-logo.svg" alt="" />apato<span>payout</span>
        </span>
        {bank ? <BrandLogo logo={bank} name={bankName(bank)} size={compact ? 'sm' : 'md'} /> : <span className="payout-card__nobank">Bank</span>}
      </div>
      <span className="payout-card__chip" aria-hidden="true" />
      <div className="payout-card__num" aria-label={last4 ? `Rekening berakhiran ${last4}` : 'Rekening belum diatur'}>
        {maskedNumber(last4)}
      </div>
      <div className="payout-card__row payout-card__foot">
        <div>
          <div className="payout-card__label">PEMILIK REKENING</div>
          <b>{(holder || 'Nama pemilik').toUpperCase()}</b>
          <div className="payout-card__scope">{scope.toUpperCase()}</div>
        </div>
        <span className="ap-tag ap-tag--accent">Cair H+1</span>
      </div>
    </div>
  );
}
