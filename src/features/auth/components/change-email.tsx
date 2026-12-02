'use client';

import { useActionState, useState } from 'react';

import { FormError } from '@/components/form-error';
import { Button, TextField } from '@/components/ui';

import { changeEmailAction } from '../actions';

/** "Ganti email" on the verify screen (design B2): PATCH /auth/email sends a new link to the new address. */
export function ChangeEmail({ email }: { email: string }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(changeEmailAction, undefined);
  if (!open) {
    return <p className="verify-switch">Salah ketik email? <button type="button" className="link-button" onClick={() => setOpen(true)}>Ganti email</button></p>;
  }
  return (
    <form action={action} className="stack">
      <FormError state={state} />
      <TextField label="Email baru" name="email" type="email" autoComplete="email" required autoFocus
        defaultValue={state?.values?.email ?? email} error={state?.fields?.email}
        hint="Tautan lama tidak berlaku lagi setelah email diganti." />
      <div className="row">
        <Button variant="soft" onClick={() => setOpen(false)} disabled={pending}>Batal</Button>
        <Button type="submit" loading={pending}>Kirim ke email baru</Button>
      </div>
    </form>
  );
}
