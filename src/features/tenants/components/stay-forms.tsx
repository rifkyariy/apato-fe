'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';

import { FormError } from '@/components/form-error';
import { DateField, Button, SelectField, TextareaField, TextField, useToast } from '@/components/ui';
import type { FormState } from '@/domain/form';
import type { Room, Tenant } from '@/domain/tenant';
import { moveStayAction, updateTenantAction } from '@/features/rooms/actions';
import { formatRupiah, todayJakarta } from '@/lib/format';

/** Shared toggle-open form shell: a button until opened, then the form with Simpan / Batal. */
function useInlineForm() {
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<FormState>();
  const [pending, start] = useTransition();
  const submit = (run: () => Promise<FormState>, success: { title: string; message: string }) => start(async () => {
    const r = await run();
    setState(r);
    if (r?.ok) {
      toast({ tone: 'success', ...success });
      setOpen(false);
      router.refresh();
    }
  });
  return { open, setOpen, state, pending, submit };
}

export function EditTenantForm({ tenant }: { tenant: Tenant }) {
  const f = useInlineForm();
  if (!f.open) return <Button variant="soft" onClick={() => f.setOpen(true)}>Ubah data penyewa</Button>;

  return (
    <form className="td__checkout" onSubmit={(e) => { e.preventDefault(); const form = new FormData(e.currentTarget); f.submit(
      () => updateTenantAction(tenant.id, {
        name: String(form.get('name')).trim(), phone: String(form.get('phone')).trim(), notes: String(form.get('notes')).trim(),
      }),
      { title: 'Data penyewa tersimpan', message: 'Perubahan nama, WhatsApp, dan catatan sudah disimpan.' },
    ); }}>
      <FormError state={f.state} />
      <TextField label="Nama penyewa" name="name" placeholder="Nama sesuai KTP, mis. Rina Aulia" required maxLength={100} defaultValue={tenant.name} error={f.state?.fields?.name} />
      <TextField label="No. WhatsApp" name="phone" type="tel" inputMode="tel" placeholder="mis. 0812 3456 7890" required defaultValue={tenant.phone} error={f.state?.fields?.phone} />
      <TextareaField label="Catatan internal" name="notes" rows={3} placeholder="mis. bawa motor, kontak darurat: ibu 0813…" maxLength={1000} defaultValue={tenant.notes ?? ''} error={f.state?.fields?.notes} />
      <div className="row">
        <Button type="submit" loading={f.pending}>Simpan</Button>
        <Button variant="soft" onClick={() => f.setOpen(false)} disabled={f.pending}>Batal</Button>
      </div>
    </form>
  );
}

export function MoveRoomForm({ stayId, checkInDate, rooms }: { stayId: string; checkInDate: string; rooms: Room[] }) {
  const f = useInlineForm();
  if (!f.open) {
    return (
      <Button variant="soft" onClick={() => f.setOpen(true)} disabled={!rooms.length} title={rooms.length ? undefined : 'Tidak ada kamar kosong di properti ini'}>
        Pindah kamar
      </Button>
    );
  }

  return (
    <form className="td__checkout" onSubmit={(e) => { e.preventDefault(); const form = new FormData(e.currentTarget); f.submit(
      () => moveStayAction(stayId, String(form.get('room_id')), String(form.get('move_date'))),
      { title: 'Penyewa dipindahkan', message: 'Kamar lama kembali kosong, kamar baru sudah terisi.' },
    ); }}>
      <FormError state={f.state} />
      <SelectField label="Kamar tujuan" name="room_id" required error={f.state?.fields?.room_id}>
        {rooms.map((r) => <option key={r.id} value={r.id}>Kamar {r.number} · {r.room_type.name} · {formatRupiah(r.room_type.price)}</option>)}
      </SelectField>
      <DateField label="Tanggal pindah" name="move_date" required min={checkInDate} max={todayJakarta()}
        defaultValue={todayJakarta()} error={f.state?.fields?.move_date} />
      <div className="row">
        <Button type="submit" loading={f.pending}>Pindahkan</Button>
        <Button variant="soft" onClick={() => f.setOpen(false)} disabled={f.pending}>Batal</Button>
      </div>
    </form>
  );
}
