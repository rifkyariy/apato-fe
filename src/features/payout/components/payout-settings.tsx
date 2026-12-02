'use client';

import { useState } from 'react';

import { Button, Card, Chip, EmptyState, StatusDot, useToast, WalletIcon } from '@/components/ui';
import { bankName } from '@/lib/payment-brands';

import { usePayoutAccount } from '../payout-account';
import { PayoutAccountForm, type PayoutDraft } from './payout-account-form';
import { PayoutCard } from './payout-card';

/** Pengaturan › Rekening pencairan (design: Pengaturan payout card + "Ubah rekening"). */
export function PayoutSettings({ userId, ownerName }: { userId: string; ownerName: string }) {
  const saved = usePayoutAccount(userId);
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<PayoutDraft>();
  const showForm = editing || !saved;
  const card = showForm && draft
    ? { bank: draft.bank, holder: draft.holder, last4: draft.number.slice(-4) || undefined }
    : { bank: saved?.bank, holder: saved?.holder ?? ownerName, last4: saved?.last4 };

  return (
    <Card as="section" className="payout-settings" aria-labelledby="payout-title">
      <div className="payout-settings__head">
        <div>
          <h2 id="payout-title" className="h2">Rekening pencairan</h2>
          <span className="cap">Pembayaran sewa dari penyewa dicairkan ke rekening ini, H+1 setelah lunas.</span>
        </div>
        {saved && <Chip tone="success"><StatusDot status="paid" />{bankName(saved.bank)} •••• {saved.last4}</Chip>}
      </div>

      <div className="payout-settings__body">
        <PayoutCard {...card} scope="Semua properti" />
        <div className="payout-settings__side">
          {showForm ? (
            <PayoutAccountForm
              userId={userId}
              initial={saved}
              defaultHolder={ownerName}
              onDraft={setDraft}
              submitLabel={saved ? 'Simpan perubahan' : 'Simpan rekening'}
              onCancel={saved ? () => { setEditing(false); setDraft(undefined); } : undefined}
              onSaved={() => {
                setEditing(false);
                setDraft(undefined);
                toast({ tone: 'success', title: 'Rekening tersimpan', message: 'Pencairan berikutnya dikirim ke rekening ini.' });
              }}
            />
          ) : (
            <>
              <EmptyState size="sm" icon={<WalletIcon />} title="Belum ada pencairan"
                text="Saldo dari pembayaran penyewa akan muncul di sini." />
              <div className="payout-settings__actions">
                <Button variant="soft" size="sm" onClick={() => setEditing(true)}>Ubah rekening</Button>
              </div>
            </>
          )}
        </div>
      </div>
    </Card>
  );
}
