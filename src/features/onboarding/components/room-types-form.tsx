'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useId, useMemo, useState, useTransition } from 'react';

import {
  Alert, Button, Card, cn, ErrorIcon, FieldShell, IconButton, PlusIcon, TextField, TrashIcon, useToast,
} from '@/components/ui';
import type { FieldErrors } from '@/domain/form';
import type { Plan } from '@/domain/auth';
import { formatRupiah } from '@/lib/format';
import { routes } from '@/lib/routes';

import { saveRoomTypesAction } from '../actions';
import { parseRoomNumbers, problemMessage } from '../room-numbers';

const MAX_PRICE = 100_000_000;

type CardState = { key: number; name: string; price: string; numbers: string };

let nextKey = 1;
const emptyCard = (): CardState => ({ key: nextKey++, name: '', price: '', numbers: '' });

function buildPreview(cards: CardState[], remaining: number) {
  const result = [];
  const seen = new Map<string, number>();
  let left = remaining;
  for (const [index, card] of cards.entries()) {
    const parsed = card.numbers.trim() ? parseRoomNumbers(card.numbers) : null;
    const numbers = parsed?.ok ? parsed.numbers : [];
    const duplicateOf = numbers.map((n) => seen.get(n.toLowerCase())).find((i) => i !== undefined);
    for (const n of numbers) {
      if (!seen.has(n.toLowerCase())) seen.set(n.toLowerCase(), index);
    }
    const fits = numbers.slice(0, left);
    left -= fits.length;
    result.push({ parsed, numbers, fits, skipped: numbers.slice(fits.length), duplicateOf, price: priceValue(card.price) });
  }
  return result;
}

const priceValue = (text: string) => Number(text.replace(/\D/g, '').slice(0, 12)) || 0;
const priceText = (value: number) => (value ? new Intl.NumberFormat('id-ID').format(value) : '');

export function RoomTypesForm({ propertyId, propertyName, plan }: { propertyId: string; propertyName: string; plan: Plan }) {
  const router = useRouter();
  const toast = useToast();
  const [cards, setCards] = useState<CardState[]>(() => [emptyCard()]);
  const [submitted, setSubmitted] = useState(false);
  const [serverErrors, setServerErrors] = useState<{ message?: string; byCard: Record<number, FieldErrors> }>({ byCard: {} });
  const [pending, startTransition] = useTransition();

  const remaining = Math.max(0, plan.room_limit - plan.rooms_used);

  const preview = useMemo(() => buildPreview(cards, remaining), [cards, remaining]);

  const totalRequested = preview.reduce((t, p) => t + p.numbers.length, 0);
  const totalFits = preview.reduce((t, p) => t + p.fits.length, 0);
  const skippedAll = preview.flatMap((p) => p.skipped);

  const clientErrors = preview.map((p, i): FieldErrors => {
    const e: FieldErrors = {};
    const c = cards[i];
    if (!c.name.trim()) e.name = 'Nama tipe wajib diisi.';
    if (!p.price) e.price = 'Harga sewa wajib diisi.';
    else if (p.price > MAX_PRICE) e.price = `Harga sewa maksimal ${formatRupiah(MAX_PRICE)}.`;
    if (p.parsed && !p.parsed.ok) e.room_numbers = problemMessage(p.parsed.problem);
    else if (!p.parsed) e.room_numbers = 'Nomor kamar wajib diisi.';
    else if (p.duplicateOf !== undefined) {
      e.room_numbers = `Nomor kamar ini sudah dipakai di Tipe kamar ${p.duplicateOf + 1}. Ubah nomor atau hapus dari salah satu kartu.`;
    }
    return e;
  });
  const errorsFor = (i: number): FieldErrors => ({
    ...(submitted ? clientErrors[i] : {}),
    ...serverErrors.byCard[cards[i].key],
  });
  const cardsWithErrors = cards.map((_, i) => i).filter((i) => Object.keys(errorsFor(i)).length > 0);

  const update = (key: number, patch: Partial<CardState>) => {
    setCards((all) => all.map((c) => (c.key === key ? { ...c, ...patch } : c)));
    setServerErrors((s) => {
      const byCard = { ...s.byCard };
      delete byCard[key];
      return { ...s, byCard };
    });
  };

  const save = () => {
    setSubmitted(true);
    if (clientErrors.some((e) => Object.keys(e).length > 0)) {
      return;
    }
    const payload = cards.map((c, i) => ({ name: c.name.trim(), price: preview[i].price, room_numbers: c.numbers.trim() }));
    startTransition(async () => {
      const result = await saveRoomTypesAction(propertyId, payload);
      if (!result.ok) {
        const byCard: Record<number, FieldErrors> = {};
        let general: string | undefined = Object.keys(result.fields).length ? undefined : result.message;
        for (const [path, message] of Object.entries(result.fields)) {
          const m = /^room_types\.(\d+)\.(\w+)$/.exec(path);
          const card = m ? cards[Number(m[1])] : undefined;
          if (card && m) {
            (byCard[card.key] ??= {})[m[2]] = message;
          } else {
            general = message;
          }
        }
        setServerErrors({ message: general, byCard });
        return;
      }
      toast(result.skipped.length
        ? { tone: 'warning', title: `${result.created} dari ${result.requested} kamar dibuat`, message: `Nomor ${result.skipped.join(', ')} tidak ikut karena batas paket ${plan.room_limit} kamar.` }
        : { tone: 'success', title: 'Kamar tersimpan', message: `${result.created} kamar ditambahkan ke ${propertyName}.` });
      router.push(`${routes.dashboard}?property=${propertyId}`);
    });
  };

  return (
    <div className="rt">
      {serverErrors.message && <Alert tone="danger">{serverErrors.message}</Alert>}
      {cardsWithErrors.length > 0 && (
        <Alert tone="danger" title={`${cardsWithErrors.length} isian perlu diperbaiki`}>
          {cardsWithErrors.map((i) => `Tipe kamar ${i + 1}`).join(', ').replace(/, ([^,]*)$/, ' dan $1')}
        </Alert>
      )}

      {cards.map((card, i) => (
        <RoomTypeCard
          key={card.key}
          index={i}
          card={card}
          preview={preview[i]}
          errors={errorsFor(i)}
          canRemove={cards.length > 1}
          onChange={(patch) => update(card.key, patch)}
          onRemove={() => setCards((all) => all.filter((c) => c.key !== card.key))}
        />
      ))}

      <button type="button" className="rt__add" onClick={() => setCards((all) => [...all, emptyCard()])}>
        <PlusIcon width={18} height={18} />Tambah tipe kamar
      </button>

      {skippedAll.length > 0 && (
        <Alert tone="warning" title={`${totalFits} dari ${totalRequested} kamar akan dibuat`}>
          {plan.is_trial ? 'Paket coba gratis' : `Paket ${plan.name}`} mencakup hingga {plan.room_limit} kamar
          {plan.rooms_used > 0 && ` (${plan.rooms_used} sudah terpakai)`}. Kamar nomor {rangeText(skippedAll)} belum akan dibuat.
        </Alert>
      )}

      <div className="rt__summary" aria-live="polite">
        <b>{totalFits} kamar akan dibuat</b>
        <span>{cards.length} tipe kamar</span>
      </div>

      <Button size="lg" block onClick={save} loading={pending} disabled={totalFits === 0 && !submitted}>
        {pending ? 'Menyimpan…' : 'Simpan dan lanjut'}
      </Button>
      <Link href={`${routes.dashboard}?property=${propertyId}`} className="rt__skip">Lewati dulu</Link>
    </div>
  );
}

function RoomTypeCard({ index, card, preview, errors, canRemove, onChange, onRemove }: {
  index: number;
  card: CardState;
  preview: { numbers: string[]; fits: string[]; skipped: string[]; price: number };
  errors: FieldErrors;
  canRemove: boolean;
  onChange: (patch: Partial<CardState>) => void;
  onRemove: () => void;
}) {
  const id = useId();
  const priceId = `${id}-price`;
  const hasErrors = Object.keys(errors).length > 0;

  return (
    <Card as="section" className={cn('rt__card', hasErrors && 'rt__card--error')} aria-labelledby={`${id}-title`}>
      <div className="rt__head">
        <h2 id={`${id}-title`} className="rt__title">Tipe kamar {index + 1}</h2>
        {canRemove && (
          <IconButton label={`Hapus tipe kamar ${index + 1}`} variant="subtle" onClick={onRemove}><TrashIcon /></IconButton>
        )}
      </div>

      <div className="rt__row">
        <TextField id={`${id}-name`} label="Nama tipe" placeholder="Standar" maxLength={100}
          value={card.name} onChange={(e) => onChange({ name: e.target.value })} error={errors.name} />
        <FieldShell id={priceId} label="Harga sewa per bulan" error={errors.price}>
          <span className="rt__prefix" aria-hidden="true">Rp</span>
          <input id={priceId} className="ap-input rt__price" inputMode="numeric" placeholder="0"
            aria-invalid={errors.price ? true : undefined} aria-describedby={errors.price ? `${priceId}-error` : undefined}
            value={priceText(priceValue(card.price))} onChange={(e) => onChange({ price: e.target.value })} />
        </FieldShell>
      </div>

      <TextField id={`${id}-numbers`} label="Nomor kamar" placeholder="101-110" autoComplete="off" spellCheck={false}
        value={card.numbers} onChange={(e) => onChange({ numbers: e.target.value })}
        hint="Tulis rentang seperti 101-110, atau pisahkan dengan koma." error={errors.room_numbers} />

      {preview.numbers.length > 0 && (
        <div className="rt__preview">
          <ul className="rt__chips" aria-label={`Pratinjau ${preview.numbers.length} nomor kamar`}>
            {preview.numbers.slice(0, 60).map((n) => (
              <li key={n} className={cn('rt__chip', preview.skipped.includes(n) && 'rt__chip--skipped')}>{n}</li>
            ))}
            {preview.numbers.length > 60 && <li className="rt__chip rt__chip--more">+{preview.numbers.length - 60} lagi</li>}
          </ul>
          <p className="cap">
            {preview.skipped.length > 0 ? `${preview.fits.length} dari ${preview.numbers.length}` : preview.numbers.length} kamar
            {preview.price > 0 && ` × ${formatRupiah(preview.price)} per bulan`}
          </p>
          {preview.skipped.length > 0 && (
            <p className="rt__skipnote"><ErrorIcon width={14} height={14} />Nomor bergaris tidak ikut dibuat karena batas paket.</p>
          )}
        </div>
      )}
    </Card>
  );
}

function rangeText(numbers: string[]): string {
  if (numbers.length > 2) {
    const nums = numbers.map(Number);
    const consecutive = nums.every((n, i) => Number.isInteger(n) && (i === 0 || n === nums[i - 1] + 1));
    if (consecutive) return `${numbers[0]} sampai ${numbers.at(-1)}`;
  }
  return numbers.length > 8 ? `${numbers.slice(0, 8).join(', ')}, dan ${numbers.length - 8} lainnya` : numbers.join(', ');
}
