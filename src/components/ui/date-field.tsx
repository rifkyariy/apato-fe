'use client';

import { createPortal } from 'react-dom';
import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';

import { cn } from './cn';
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon, ErrorIcon } from './icons';

const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const DAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

const iso = (y: number, m: number, d: number) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const parse = (v?: string) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v.split('-').map(Number) : null);
const todayIso = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' });
export const formatDateId = (v: string) => {
  const p = parse(v);
  return p ? `${p[2]} ${MONTHS[p[1] - 1].slice(0, 3)} ${p[0]}` : '';
};

export type DateFieldProps = {
  label: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (e: { target: { value: string; name?: string } }) => void;
  min?: string;
  max?: string;
  required?: boolean;
  error?: string;
  hint?: string;
  placeholder?: string;
  className?: string;
};

/** Apato date picker: same API as a native date input (ISO `yyyy-mm-dd`), posts `name` with forms. */
export function DateField({ label, name, value, defaultValue, onChange, min, max, error, hint, placeholder = 'Pilih tanggal', className }: DateFieldProps) {
  const id = useId();
  const [inner, setInner] = useState(defaultValue ?? '');
  const selected = value ?? inner;
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<CSSProperties>();
  const button = useRef<HTMLButtonElement>(null);
  const pop = useRef<HTMLDivElement>(null);
  const start = parse(selected) ?? parse(todayIso())!;
  const [view, setView] = useState({ y: start[0], m: start[1] - 1 });
  const today = todayIso();

  // Fixed position so side panels (overflow: auto) never clip the calendar; flips up near the screen bottom.
  const toggle = () => {
    if (!open) {
      const p = parse(selected) ?? parse(today)!;
      setView({ y: p[0], m: p[1] - 1 });
      const r = button.current!.getBoundingClientRect();
      const height = 400;
      const below = window.innerHeight - r.bottom > height + 16;
      setPos({ position: 'fixed', left: Math.max(8, Math.min(r.left, window.innerWidth - 312)),
        ...(below ? { top: r.bottom + 8, bottom: 'auto' } : { top: 'auto', bottom: window.innerHeight - r.top + 8 }) });
    }
    setOpen(!open);
  };
  useEffect(() => {
    if (!open) return;
    const inside = (t: EventTarget | null) => t instanceof Node && (!!button.current?.contains(t) || !!pop.current?.contains(t));
    const close = (e: Event) => { if (!inside(e.target)) setOpen(false); };
    window.addEventListener('pointerdown', close);
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    return () => {
      window.removeEventListener('pointerdown', close);
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
    };
  }, [open]);
  const move = (step: number) => setView(({ y, m }) => ({ y: y + Math.floor((m + step) / 12), m: (m + step + 12) % 12 }));
  const pick = (v: string) => {
    if (value === undefined) setInner(v);
    onChange?.({ target: { value: v, name } });
    setOpen(false);
  };
  const out = (v: string) => (min && v < min) || (max && v > max);
  const first = (new Date(view.y, view.m, 1).getDay() + 6) % 7;
  const days = new Date(view.y, view.m + 1, 0).getDate();

  return (
    <div className={cn('ap-field ap-sel ap-date', className)} onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
>
      <span className="ap-field__label" id={`${id}-label`}>{label}</span>
      <button ref={button} type="button" className={cn('ap-sel__btn', !selected && 'ap-sel__btn--empty')} aria-haspopup="dialog" aria-expanded={open}
        aria-labelledby={`${id}-label ${id}-value`} data-invalid={error ? true : undefined} onClick={toggle}>
        <span className="ap-sel__value" id={`${id}-value`}>{selected ? formatDateId(selected) : placeholder}</span>
        <CalendarIcon width={16} height={16} />
      </button>
      {name && <input type="hidden" name={name} value={selected} />}
      {open && createPortal(
        <div ref={pop} className="ap-sel__pop ap-date__pop" style={pos} role="dialog" aria-label={`Pilih ${label.toLowerCase()}`}>
          <div className="ap-date__head">
            <button type="button" className="ap-date__nav" aria-label="Bulan sebelumnya" onClick={() => move(-1)}><ChevronLeftIcon width={16} height={16} /></button>
            <b>{MONTHS[view.m]} {view.y}</b>
            <button type="button" className="ap-date__nav" aria-label="Bulan berikutnya" onClick={() => move(1)}><ChevronRightIcon width={16} height={16} /></button>
          </div>
          <div className="ap-date__grid">
            {DAYS.map((d) => <span key={d} className="ap-date__dow">{d}</span>)}
            {Array.from({ length: first }, (_, i) => <span key={`e${i}`} />)}
            {Array.from({ length: days }, (_, i) => {
              const v = iso(view.y, view.m, i + 1);
              return (
                <button key={v} type="button" disabled={!!out(v)} aria-pressed={v === selected}
                  className={cn('ap-date__day', v === selected && 'is-sel', v === today && 'is-today')} onClick={() => pick(v)}>
                  {i + 1}
                </button>
              );
            })}
          </div>
          {!out(today) && <button type="button" className="ap-link-btn ap-date__today" onClick={() => pick(today)}>Hari ini</button>}
        </div>,
        document.body,
      )}
      {error ? <p className="ap-field__error"><ErrorIcon />{error}</p> : hint ? <p className="ap-field__hint">{hint}</p> : null}
    </div>
  );
}
