'use client';

import { useState, useTransition } from 'react';

import { Alert, ArrowLeftIcon, ArrowRightIcon, Button, ButtonLink, Card, StepBar } from '@/components/ui';
import { routes } from '@/lib/routes';

import { createPropertyWithRoomsAction, openPropertyAction } from '../actions';
import { toRoomTypesPayload } from '../room-plan';
import { composeAddress, initialWizard, validateStep, type StepErrors, type WizardState } from './wizard-state';
import { InfoStep, PaymentStep, provinceOf, RoomsStep, SummaryStep } from './wizard-steps';

import './new-property.css';

const STEPS = ['Info properti', 'Kamar', 'Pembayaran', 'Selesai'];
const SUMMARY = 3;

export function NewPropertyWizard({ owner, canCancel }: { owner: { id: string; name: string }; canCancel: boolean }) {
  const [state, setState] = useState<WizardState>(initialWizard);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<StepErrors>({});
  const [serverError, setServerError] = useState<string>();
  const [result, setResult] = useState<{ propertyId: string; created: number; requested: number; skipped: string[] }>();
  const [createdId, setCreatedId] = useState<string>();
  const [pending, startTransition] = useTransition();

  const update = (next: WizardState) => {
    setState(next);
    if (Object.keys(errors).length) setErrors(validateStep(step, next));
  };
  const go = (next: number) => {
    setErrors({});
    setServerError(undefined);
    setStep(next);
  };

  const submit = () => {
    startTransition(async () => {
      const r = await createPropertyWithRoomsAction({
        propertyId: createdId,
        name: state.info.name.trim(),
        address: composeAddress(state.info, provinceOf(state.info.city)),
        roomTypes: toRoomTypesPayload(state.plan, state.types, state.assign),
      });
      if (r.ok) {
        setResult(r);
        go(SUMMARY);
        return;
      }
      setCreatedId(r.propertyId);
      const back = r.step === 'info' ? 0 : 1;
      setStep(back);
      setErrors(r.step === 'info' ? { name: r.fields.name, street: r.fields.address } : {});
      setServerError(Object.values(r.fields)[0] ?? r.message);
    });
  };

  const next = () => {
    const e = validateStep(step, state);
    setErrors(e);
    if (Object.keys(e).length) return;
    if (step === 2) submit();
    else go(step + 1);
  };

  return (
    <div className="np">
      <header className="ap-page-head">
        <span className="eyebrow">PROPERTI BARU</span>
        <h1 className="ap-page-title">Tambah properti</h1>
        <span className="cap np__lead">3 langkah singkat, sekitar 3 menit. Penyewa, fasilitas, dan tim bisa dilengkapi setelahnya.</span>
      </header>

      <StepBar steps={STEPS} current={step} />

      <Card as="section" className="np__card" aria-label={`Langkah ${step + 1}: ${STEPS[step]}`}>
        {serverError && <Alert tone="danger">{serverError}</Alert>}
        {step === 0 && <InfoStep state={state} set={update} errors={errors} />}
        {step === 1 && <RoomsStep state={state} set={update} errors={errors} />}
        {step === 2 && <PaymentStep state={state} set={update} errors={errors} owner={owner} />}
        {step === SUMMARY && result && <SummaryStep state={state} result={result} />}

        <footer className="np__nav">
          <div>
            {step === 0 && canCancel && <ButtonLink href={routes.dashboard} variant="soft">Batal</ButtonLink>}
            {step > 0 && step < SUMMARY && (
              <Button variant="soft" onClick={() => go(step - 1)} disabled={pending} icon={<ArrowLeftIcon />}>Kembali</Button>
            )}
          </div>
          {step < SUMMARY
            ? (
              <Button onClick={next} loading={pending}>
                {step === 2 ? (pending ? 'Membuat properti…' : 'Buat properti') : 'Lanjut'}
                {!pending && <ArrowRightIcon />}
              </Button>
            )
            : (
              <Button variant="dark" loading={pending}
                onClick={() => result && startTransition(() => openPropertyAction(result.propertyId))}>
                Buka Beranda
              </Button>
            )}
        </footer>
      </Card>
    </div>
  );
}
