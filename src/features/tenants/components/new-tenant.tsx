'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';

import { FormError } from '@/components/form-error';
import { DockHead, SideDock } from '@/components/layout/app-shell';
import {
  BikeIcon, Button, ButtonLink, cn, ChoiceTiles, DateField, DoorIcon, EmptyState, ImageIcon, PlusIcon, SelectField, ShirtIcon, TextField, ToggleRow,
  UploadIcon, UsersIcon, useToast, ZapIcon,
} from '@/components/ui';
import type { FormState } from '@/domain/form';
import type { Room } from '@/domain/tenant';
import { checkInAction } from '@/features/rooms/actions';
import { floorOf } from '@/features/rooms/room-view';
import { formatRupiah, todayJakarta } from '@/lib/format';
import { routes } from '@/lib/routes';

import './tenants.css';

/** "Penyewa baru" panel (design: Tambah penyewa), opened by `?panel=new`; saves as a check-in into an empty room. */
export function NewTenantDock({ propertyId, rooms, open, roomId }: { propertyId: string; rooms: Room[]; open: boolean; roomId?: string }) {
  const router = useRouter();
  const close = () => router.replace(`${routes.tenants}?property=${propertyId}`, { scroll: false });
  return (
    <SideDock label="Penyewa baru" open={open}>
      {open && <NewTenantForm key={roomId} propertyId={propertyId} rooms={rooms} onClose={close} initialRoomId={roomId} />}
    </SideDock>
  );
}

/** Shared intake form (Penyewa baru, and check-in from a room on Kamar when `fixedRoomId` is set). */
export function NewTenantForm({ propertyId, rooms, onClose, fixedRoomId, initialRoomId, hideHead }: {
  propertyId: string; rooms: Room[]; onClose: () => void; fixedRoomId?: string; initialRoomId?: string; hideHead?: boolean;
}) {
  const toast = useToast();
  const [state, setState] = useState<FormState>();
  const [pending, start] = useTransition();
  const empty = rooms.filter((r) => !r.current_tenant);
  const [step, setStep] = useState(0);
  const [roomId, setRoomId] = useState(fixedRoomId ?? (empty.some((r) => r.id === initialRoomId) ? initialRoomId! : empty[0]?.id ?? ''));

  if (empty.length === 0) {
    return (
      <>
        <DockHead title="Penyewa baru" onClose={onClose} />
        <EmptyState size="sm" icon={<DoorIcon />} title="Semua kamar sudah terisi"
          text="Tambah kamar dulu, atau check-out penyewa yang keluar, supaya ada kamar kosong untuk penyewa baru."
          action={<ButtonLink href={`${routes.newRooms}?property=${propertyId}`} size="sm"><PlusIcon />Tambah kamar</ButtonLink>} />
      </>
    );
  }

  const STEPS = ['Data diri', 'Kamar & kontrak', 'Dokumen'];
  /** Checks only the current step's required fields (the server validates everything again on save). */
  const next = (form: HTMLFormElement | null) => {
    if (!form) return;
    const f = new FormData(form);
    const fields: Record<string, string> = {};
    if (step === 0) {
      if (!String(f.get('name') ?? '').trim()) fields.name = 'Nama penyewa wajib diisi.';
      const phone = String(f.get('phone') ?? '').replace(/[\s-]/g, '');
      if (!phone) fields.phone = 'No. WhatsApp wajib diisi.';
      else if (!/^\+?\d{8,15}$/.test(phone)) fields.phone = 'No. WhatsApp hanya angka, 8–15 digit.';
    }
    if (step === 1) {
      if (!roomId) fields.room_id = 'Pilih kamar untuk penyewa ini.';
      if (!f.get('check_in_date')) fields.check_in_date = 'Tanggal mulai wajib diisi.';
    }
    const values = { name: String(f.get('name') ?? ''), phone: String(f.get('phone') ?? ''), check_in_date: String(f.get('check_in_date') ?? '') };
    if (Object.keys(fields).length) { setState({ fields, values }); return; }
    setState(undefined);
    setStep(step + 1);
  };
  const room = empty.find((r) => r.id === roomId);
  const rent = room?.room_type.price ?? 0;
  const DURATIONS = ['12 bulan', '6 bulan', 'Bulanan'];
  const EXTRAS = [
    { value: 'listrik', label: 'Listrik token', icon: <ZapIcon /> },
    { value: 'parkir', label: 'Parkir motor', icon: <BikeIcon /> },
    { value: 'laundry', label: 'Laundry', icon: <ShirtIcon /> },
  ];

  return (
    <form className="dock-form" onSubmit={(e) => {
      e.preventDefault();
      if (step < 2) { next(e.currentTarget); return; } // Enter moves to the next step instead of saving early
      const form = new FormData(e.currentTarget);
      if (!roomId) { setState({ message: 'Pilih kamar untuk penyewa ini.' }); return; }
      // ponytail: the API stores only name, phone, move-in date and notes; the rest of the design's fields go into notes.
      const extras = form.getAll('extras').map((v) => EXTRAS.find((x) => x.value === v)?.label).filter(Boolean);
      form.set('notes', [
        form.get('email') && `Email: ${form.get('email')}`,
        form.get('job') && `Pekerjaan/kampus: ${form.get('job')}`,
        `Durasi: ${form.get('duration')}`,
        extras.length && `Biaya tambahan: ${extras.join(', ')}`,
      ].filter(Boolean).join(' · '));
      start(async () => {
        const r = await checkInAction(propertyId, roomId, form);
        setState(r);
        if (r?.fields?.name || r?.fields?.phone) setStep(0);
        else if (r?.fields?.check_in_date || r?.fields?.room_id) setStep(1);
        if (r?.ok) {
          toast({ tone: 'success', title: 'Penyewa ditambahkan', message: `${form.get('name')} sekarang menempati kamar ${room?.number}.` });
          onClose();
        }
      });
    }}>
      <div className="nt-top">
        {!hideHead && <DockHead title="Penyewa baru" onClose={onClose} />}
        <div className="nt-steps" role="list" aria-label="Langkah">
          {STEPS.map((label, i) => (
            <button key={label} type="button" role="listitem" className={cn(i <= step && 'is-on', i === step && 'is-current')}
              aria-current={i === step ? 'step' : undefined} disabled={i > step} onClick={() => setStep(i)}><i />{label}</button>
          ))}
        </div>
      </div>
      <FormError state={state} />

      <div className="nt-step" hidden={step !== 0}>
      <b className="nt-sec"><UsersIcon />Data diri</b>
      <TextField label="Nama lengkap" name="name" placeholder="Nama sesuai KTP, mis. Rina Aulia" required maxLength={100}
        defaultValue={state?.values?.name} error={state?.fields?.name} />
      <div className="grid2">
        <TextField label="No. WhatsApp" name="phone" type="tel" inputMode="tel" placeholder="0812 3456 7890" required
          defaultValue={state?.values?.phone} error={state?.fields?.phone} />
        <TextField label="Email (opsional)" name="email" type="email" placeholder="nama@email.com" />
      </div>
      <TextField label="Pekerjaan / kampus" name="job" placeholder="mis. Mahasiswa UI atau karyawan swasta" maxLength={80} />

      </div>

      <div className="nt-step" hidden={step !== 1}>
      <b className="nt-sec"><DoorIcon />Kamar &amp; kontrak</b>
      {!fixedRoomId && <SelectField label="Kamar" value={roomId} onChange={(e) => setRoomId(e.target.value)} searchable error={state?.fields?.room_id}>
        {empty.map((r) => (
          <option key={r.id} value={r.id}>
            <span className="nt-room">
              <b>Kamar {r.number}</b>
              <span className="nt-room__meta">{r.room_type.name}{floorOf(r.number) ? ` · Lantai ${floorOf(r.number)}` : ''}</span>
              <span className="nt-room__price">{formatRupiah(r.room_type.price)}/bln</span>
            </span>
          </option>
        ))}
      </SelectField>}
      <div className="grid2">
        <DateField label="Mulai" name="check_in_date" required max={todayJakarta()}
          defaultValue={state?.values?.check_in_date ?? todayJakarta()} error={state?.fields?.check_in_date} />
        <SelectField label="Durasi" name="duration" defaultValue={DURATIONS[0]}>
          {DURATIONS.map((d) => <option key={d} value={d}>{d}</option>)}
        </SelectField>
      </div>
      <div className="nt-sum">
        <div className="row row--between"><span className="cap">Sewa / bulan</span><b>{formatRupiah(rent)}</b></div>
        <div className="row row--between"><span className="cap">Deposit (1x sewa)</span><b>{formatRupiah(rent)}</b></div>
        <div className="row row--between"><span className="cap">Bayar pertama</span><b>{formatRupiah(rent * 2)}</b></div>
      </div>
      <ChoiceTiles legend="Biaya tambahan" name="extras" multiple columns={3} defaultValue={['parkir']} options={EXTRAS} />

      </div>

      <div className="nt-step" hidden={step !== 2}>
      <b className="nt-sec"><ImageIcon />Dokumen</b>
      <div className="grid2">
        {['Foto KTP', 'Kontrak'].map((d) => (
          <button key={d} type="button" className="drop" onClick={() => toast({ tone: 'info', title: 'Segera hadir', message: `Unggah ${d.toLowerCase()} belum tersedia.` })}>
            <UploadIcon />{d}
          </button>
        ))}
      </div>
      <ToggleRow title="Undang ke portal penyewa" description="Link masuk dikirim via WhatsApp" defaultChecked />

      </div>

      <div className="dock__foot">
        {step === 0
          ? <Button variant="soft" onClick={onClose} disabled={pending}>Batal</Button>
          : <Button variant="soft" onClick={() => setStep(step - 1)} disabled={pending}>Kembali</Button>}
        {step < 2
          ? <Button key="next" variant="dark" onClick={(e) => next(e.currentTarget.form)}>Lanjut</Button>
          : <Button key="save" type="submit" variant="dark" loading={pending}>Simpan penyewa</Button>}
      </div>
    </form>
  );
}
