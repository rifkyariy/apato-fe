'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';

import { FormError } from '@/components/form-error';
import { DateField, Button, useToast } from '@/components/ui';
import type { FormState } from '@/domain/form';
import { checkOutAction } from '@/features/rooms/actions';
import { todayJakarta } from '@/lib/format';

export function CheckOutForm({ stayId, checkInDate }: { stayId: string; checkInDate: string }) {
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState(todayJakarta());
  const [state, setState] = useState<FormState>();
  const [pending, start] = useTransition();

  if (!open) return <Button variant="soft" onClick={() => setOpen(true)}>Proses check-out</Button>;

  return (
    <div className="td__checkout">
      <FormError state={state} />
      <DateField label="Tanggal keluar" value={date} min={checkInDate} max={todayJakarta()}
        onChange={(e) => setDate(e.target.value)} error={state?.fields?.check_out_date} />
      <Button variant="danger" loading={pending} onClick={() => start(async () => {
        const r = await checkOutAction(stayId, date);
        setState(r);
        if (r?.ok) {
          toast({ tone: 'success', title: 'Check-out selesai', message: 'Kamar kembali kosong dan siap diisi.' });
          setOpen(false);
          router.refresh();
        }
      })}>Konfirmasi check-out</Button>
      <Button variant="soft" onClick={() => setOpen(false)} disabled={pending}>Batal</Button>
    </div>
  );
}
