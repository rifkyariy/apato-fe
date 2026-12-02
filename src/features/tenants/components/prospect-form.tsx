'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';

import { FormError } from '@/components/form-error';
import { Button, PlusIcon, TextField, useToast } from '@/components/ui';
import type { FormState } from '@/domain/form';
import { createTenantAction } from '@/features/rooms/actions';

/** Adds a calon penyewa (tenant without a room) via POST /tenants. */
export function ProspectForm() {
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<FormState>();
  const [pending, start] = useTransition();
  if (!open) return <Button variant="soft" size="sm" onClick={() => setOpen(true)}><PlusIcon />Calon penyewa</Button>;

  return (
    <form className="tn__prospect" onSubmit={(e) => {
      e.preventDefault();
      const form = new FormData(e.currentTarget);
      start(async () => {
        const r = await createTenantAction(form);
        setState(r);
        if (r?.ok) {
          toast({ tone: 'success', title: 'Calon penyewa tersimpan', message: `${form.get('name')} bisa ditempatkan ke kamar dari halaman detailnya.` });
          setOpen(false);
          router.refresh();
        }
      });
    }}>
      <FormError state={state} />
      <div className="grid2">
        <TextField label="Nama lengkap" name="name" required maxLength={100} autoFocus defaultValue={state?.values?.name} error={state?.fields?.name} />
        <TextField label="No. WhatsApp" name="phone" type="tel" inputMode="tel" required placeholder="0812 3456 7890" defaultValue={state?.values?.phone} error={state?.fields?.phone} />
      </div>
      <TextField label="Catatan (opsional)" name="notes" maxLength={500} placeholder="mis. butuh kamar mulai Januari" defaultValue={state?.values?.notes} error={state?.fields?.notes} />
      <div className="row">
        <Button type="submit" size="sm" loading={pending}>Simpan calon</Button>
        <Button variant="soft" size="sm" onClick={() => setOpen(false)} disabled={pending}>Batal</Button>
      </div>
    </form>
  );
}
