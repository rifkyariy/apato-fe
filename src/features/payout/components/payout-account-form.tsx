'use client';

import { useState } from 'react';

import { BrandLogo, Button, ChoiceTiles, TextField } from '@/components/ui';
import { BANKS, type BankCode } from '@/lib/payment-brands';

import { savePayoutAccount, type PayoutAccount } from '../payout-account';

export type PayoutDraft = { bank?: BankCode; number: string; holder: string };

/** Payout account form; `onDraft` lets the caller render a live preview. */
export function PayoutAccountForm({ userId, initial, defaultHolder, onDraft, onSaved, onCancel, submitLabel = 'Simpan rekening' }: {
  userId: string;
  initial?: PayoutAccount | null;
  defaultHolder: string;
  onDraft?: (draft: PayoutDraft) => void;
  onSaved?: (account: PayoutAccount) => void;
  onCancel?: () => void;
  submitLabel?: string;
}) {
  const [draft, setDraft] = useState<PayoutDraft>({ bank: initial?.bank, number: '', holder: initial?.holder ?? defaultHolder });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const patch = (p: Partial<PayoutDraft>) => {
    const next = { ...draft, ...p };
    setDraft(next);
    onDraft?.(next);
  };

  const save = () => {
    const e: Record<string, string> = {};
    if (!draft.bank) e.bank = 'Pilih bank.';
    if (!/^\d{8,16}$/.test(draft.number)) e.number = 'Nomor rekening 8–16 angka.';
    if (!draft.holder.trim()) e.holder = 'Nama pemilik rekening wajib diisi.';
    setErrors(e);
    if (Object.keys(e).length || !draft.bank) return;
    const account = { bank: draft.bank, holder: draft.holder.trim(), last4: draft.number.slice(-4) };
    savePayoutAccount(userId, account);
    onSaved?.(account);
  };

  return (
    <div className="payout-form">
      <div>
        <ChoiceTiles legend="Bank" name="bank" columns={5} value={draft.bank} onChange={(bank) => patch({ bank })}
          options={BANKS.map((b) => ({ value: b.code, label: b.name, icon: <BrandLogo logo={b.code} name="" size="sm" /> }))} />
        {errors.bank && <p className="ap-field__error">{errors.bank}</p>}
      </div>
      <TextField label="Nomor rekening" inputMode="numeric" autoComplete="off" placeholder="mis. 1234567890" maxLength={16}
        value={draft.number} onChange={(e) => patch({ number: e.target.value.replace(/\D/g, '') })} error={errors.number}
        hint="Hanya 4 angka terakhir yang ditampilkan." />
      <TextField label="Nama pemilik rekening" placeholder="Sesuai buku tabungan" maxLength={100}
        value={draft.holder} onChange={(e) => patch({ holder: e.target.value })} error={errors.holder} />
      <div className="payout-form__actions">
        {onCancel && <Button variant="soft" onClick={onCancel}>Batal</Button>}
        <Button onClick={save}>{submitLabel}</Button>
      </div>
    </div>
  );
}
