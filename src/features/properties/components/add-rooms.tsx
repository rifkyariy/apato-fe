'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition, type ReactNode } from 'react';

import { Alert, Button, ButtonLink, Card, CheckIcon, cn, DoorIcon, NumberStepper, PageHead, PlusIcon, useConfirm, useToast } from '@/components/ui';
import { addRoomsAction } from '@/features/onboarding/actions';
import { routes } from '@/lib/routes';

import { allRoomNumbers, floorOffsets, toRoomTypesPayload } from '../room-plan';
import { floorOf } from '@/features/rooms/room-view';
import { initialWizard, validateStep, type StepErrors, type WizardState } from './wizard-state';
import { RoomsStep } from './wizard-steps';

import './new-property.css';

/** "Tambah kamar" for an existing property: the wizard's Kamar step, continuing after the existing floors. */
type ExistingType = { id: string; name: string; price: number; numbers: string[] };

export function AddRooms({ tabs, propertyId, propertyName, existing, existingTypes, nextFloor, quota }: {
  tabs: ReactNode; propertyId: string; propertyName: string; existing: string[]; existingTypes: ExistingType[]; nextFloor: number;
  quota: { left: number; limit: number; name: string };
}) {
  const router = useRouter();
  const toast = useToast();
  // Start within the plan: never propose more rooms than the quota has left.
  const startPerFloor = Math.max(1, Math.min(initialWizard.plan.perFloor, quota.left || initialWizard.plan.perFloor));
  const [state, setState] = useState<WizardState>({
    ...initialWizard,
    plan: { ...initialWizard.plan, floors: 1, perFloor: startPerFloor, firstFloor: nextFloor, offsets: floorOffsets(existing, floorOf) },
    types: [{ name: '', price: 0, count: startPerFloor }],
  });
  const [errors, setErrors] = useState<StepErrors>({});
  const [serverError, setServerError] = useState<string>();
  const [pending, start] = useTransition();
  const confirm = useConfirm();
  const back = `${routes.rooms}?property=${propertyId}`;

  const taken = new Set(existing.map((n) => n.toLowerCase()));
  const clashes = allRoomNumbers(state.plan).filter((n) => taken.has(n.toLowerCase()));
  const update = (next: WizardState) => {
    setState(next);
    if (Object.keys(errors).length) setErrors(validateStep(1, next));
  };

  const addType = (t: ExistingType) => {
    const blank = state.types.findIndex((x) => !x.name.trim());
    const others = state.types.reduce((n, x, i) => (i === blank ? n : n + x.count), 0);
    const row = { name: t.name, price: t.price, count: Math.max(0, state.plan.floors * state.plan.perFloor - others) };
    update({ ...state, types: blank >= 0 ? state.types.map((x, i) => (i === blank ? row : x)) : [...state.types, row], assign: undefined });
  };

  const planned = allRoomNumbers(state.plan);
  const kept = new Set(planned.slice(0, quota.left));
  const dropped = planned.slice(quota.left);

  const submit = async () => {
    const e = validateStep(1, state);
    setErrors(e);
    if (Object.keys(e).length || clashes.length) return;
    if (dropped.length && !quota.left) {
      toast({ tone: 'warning', title: 'Kuota kamar paket sudah habis', message: `Batas paket ${quota.limit} kamar sudah terpakai semua. Hapus kamar lain atau tingkatkan paket dulu.` });
      return;
    }
    if (dropped.length && !(await confirm({
      tone: 'warning', title: `Paket kamu tersisa ${quota.left} kamar`, confirmLabel: `Buat ${quota.left} kamar saja`,
      message: `Kamu menambah ${planned.length} kamar, tapi batas paket ${quota.limit} kamar. Kamar ${dropped.join(', ')} tidak akan dibuat.`,
    }))) return;
    start(async () => {
      // Over the plan limit the user agreed to create only the first rooms; the rest are left out here, not by the API.
      const payload = toRoomTypesPayload(state.plan, state.types, state.assign)
        .map((p) => ({ ...p, room_numbers: p.room_numbers.split(', ').filter((n) => kept.has(n)).join(', ') }))
        .filter((p) => p.room_numbers);
      const match = (name: string) => existingTypes.find((t) => t.name.toLowerCase() === name.toLowerCase());
      const r = await addRoomsAction(
        propertyId,
        payload.flatMap((p) => { const t = match(p.name); return t ? [{ roomTypeId: t.id, room_numbers: p.room_numbers }] : []; }),
        payload.filter((p) => !match(p.name)),
      );
      if (!r.ok) {
        setServerError(Object.values(r.fields)[0] ?? r.message);
        return;
      }
      toast({
        tone: r.skipped.length ? 'warning' : 'success',
        title: `${r.created} kamar ditambahkan`,
        message: r.skipped.length
          ? `${r.skipped.length} kamar tidak dibuat karena melebihi batas paket: ${r.skipped.join(', ')}.`
          : `Kamar baru sudah muncul di denah ${propertyName}.`,
      });
      router.push(back);
    });
  };

  return (
    <div className="dash">
      {tabs}
      <PageHead title="Tambah kamar" lead={`${propertyName} · ${existing.length} kamar sekarang`}
        actions={<ButtonLink href={back} variant="ghost">Batal</ButtonLink>} />
      {existingTypes.length > 0 && (
        <div className="addrooms__types" aria-label="Tipe kamar yang ada">
          <span className="cap">Tambah ke tipe yang ada</span>
          {existingTypes.map((t) => {
            const added = state.types.some((x) => x.name.trim().toLowerCase() === t.name.toLowerCase());
            return (
              <button key={t.id} type="button" className={cn('addrooms__type', added && 'addrooms__type--on')}
                aria-pressed={added} disabled={added} onClick={() => addType(t)}>
                <span className="addrooms__ico"><DoorIcon /></span>
                <b>{t.name}</b>
                <span className="cap">{t.numbers.length} kamar</span>
                {added ? <CheckIcon /> : <PlusIcon />}
              </button>
            );
          })}
        </div>
      )}
      <QuotaStrip quota={quota} adding={planned.length} />
      <Card size="lg" className="stack">
        <div className="addrooms__head">
        <div><h2 className="h2">Kamar baru</h2><span className="cap">{(state.plan.offsets?.[state.plan.firstFloor ?? 1] ?? 0) > 0
          ? `Lantai ${state.plan.firstFloor} sudah punya kamar, jadi nomor baru melanjutkan dari ${allRoomNumbers(state.plan)[0]}.`
          : `Lantai ${nextFloor - 1 || 1} sudah terisi, jadi kamar baru mulai di lantai ${nextFloor}.`}</span></div>
        </div>
        <RoomsStep state={state} set={update} errors={errors} existing={existing} maxRooms={quota.left || undefined} leadField={
          <div className="ap-field">
            <span className="ap-field__label">Mulai dari lantai</span>
            <NumberStepper label="lantai pertama" value={state.plan.firstFloor ?? 1} min={1} max={50}
              onChange={(firstFloor) => update({ ...state, plan: { ...state.plan, firstFloor } })} />
          </div>
        } />
        {serverError && <Alert tone="danger">{serverError}</Alert>}
        <div className="row row--end">
          <Button onClick={() => submit()} loading={pending} disabled={clashes.length > 0 || quota.left === 0}>
            {dropped.length && quota.left ? `Simpan ${quota.left} kamar` : `Simpan ${planned.length} kamar`}
          </Button>
        </div>
      </Card>
    </div>
  );
}

/** One-line plan usage: grey = already used, blue = this form, red = over the limit (not created). */
function QuotaStrip({ quota, adding }: { quota: { left: number; limit: number; name: string }; adding: number }) {
  const used = quota.limit - quota.left;
  const fits = Math.min(adding, quota.left);
  const over = Math.max(0, adding - quota.left);
  const pct = (n: number) => `${(n / Math.max(quota.limit, used + adding)) * 100}%`;
  const after = Math.max(0, quota.left - adding);
  const tone = quota.left === 0 ? 'is-full' : after === 0 ? 'is-filling' : after <= quota.limit * 0.2 ? 'is-low' : '';
  return (
    <div className={`ap-card addrooms__quota ${tone}`}>
      <div className="addrooms__quotaBody">
        <span className="addrooms__plan">Paket {quota.name}{tone && <em>{tone === 'is-full' ? 'Kuota penuh' : tone === 'is-filling' ? 'Jadi penuh' : 'Hampir penuh'}</em>}</span>
        <span className="cap">{quota.left === 0
          ? `Semua ${quota.limit} kamar paket sudah terpakai. Hapus kamar yang tidak dipakai atau upgrade untuk menambah kamar.`
          : `Tersisa ${quota.left} dari ${quota.limit} kamar. Jumlah lantai dan kamar per lantai dibatasi sesuai sisa ini.`}</span>
        <div className="addrooms__quotaBar" role="img" aria-label={`${used} terpakai, ${fits} ditambah, ${over} melebihi batas, dari ${quota.limit} kamar`}>
          <i className="is-used" style={{ width: pct(used) }} />
          <i className="is-new" style={{ width: pct(fits) }} />
          {over > 0 && <i className="is-over" style={{ width: pct(over) }} />}
        </div>
        <span className="addrooms__quotaKey">
          <span><i className="is-used" />{used} terpakai</span>
          <span><i className="is-new" />+{fits} baru</span>
          {over > 0 && <span className="addrooms__over"><i className="is-over" />{over} lewat batas</span>}
          <b>{after} sisa</b><span className="cap">/ {quota.limit}</span>
        </span>
      </div>
      <div className="addrooms__quotaCta">
        <span className="cap">Butuh lebih banyak kamar?</span>
        <ButtonLink href={routes.upgrade} variant="dark">Upgrade paket</ButtonLink>
      </div>
    </div>
  );
}
