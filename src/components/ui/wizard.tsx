'use client';

import { useId, useState, type ReactNode } from 'react';

import { cn } from './cn';
import { ChevronDownIcon, SearchIcon } from './icons';

export function StepBar({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="ap-steps" aria-label="Langkah">
      {steps.map((label, i) => (
        <li key={label} className={cn('ap-steps__item', i < current && 'is-done', i === current && 'is-on')}
          aria-current={i === current ? 'step' : undefined}>
          <i aria-hidden="true" />{i + 1} · {label}
        </li>
      ))}
    </ol>
  );
}

type Choice<T extends string> = { value: T; label: ReactNode; icon?: ReactNode };

/** Controlled with `value`/`onChange`, or uncontrolled with `defaultValue` (sample-only forms). */
export function ChoiceTiles<T extends string>({ legend, name, options, value, defaultValue, onChange, columns = 3, multiple }: {
  legend: string;
  name: string;
  options: Choice<T>[];
  value?: T | T[];
  defaultValue?: T | T[];
  onChange?: (value: T) => void;
  columns?: number;
  multiple?: boolean;
}) {
  const has = (list: T | T[] | undefined, v: T) => (Array.isArray(list) ? list.includes(v) : list === v);
  return (
    <fieldset className="ap-choice">
      <legend className="ap-field__label">{legend}</legend>
      <div className="ap-choice__grid" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {options.map((o) => (
          <label key={o.value} className="ap-choice__tile">
            <input type={multiple ? 'checkbox' : 'radio'} name={name} value={o.value}
              checked={onChange ? has(value, o.value) : undefined} defaultChecked={onChange ? undefined : has(defaultValue, o.value)}
              onChange={onChange && (() => onChange(o.value))} />
            <span>{o.icon}{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

type ComboOption = { value: string; label: string; sub?: string };

export function Combobox({ label, options, value, onChange, placeholder, placeholderSub, icon, searchPlaceholder, emptyTitle, emptyText, error }: {
  label: string;
  options: ComboOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  placeholderSub?: string;
  icon?: ReactNode;
  searchPlaceholder: string;
  emptyTitle: string;
  emptyText: string;
  error?: string;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const current = options.find((o) => o.value === value);
  const q = query.trim().toLowerCase();
  const shown = q ? options.filter((o) => `${o.label} ${o.sub ?? ''}`.toLowerCase().includes(q)) : options;

  return (
    <div className="ap-field">
      <span className="ap-field__label" id={`${id}-label`}>{label}</span>
      <button type="button" className={cn('ap-combo', !current && 'ap-combo--empty')} onClick={() => setOpen(!open)}
        aria-haspopup="listbox" aria-expanded={open} aria-labelledby={`${id}-label`}
        aria-describedby={error ? `${id}-error` : undefined} data-invalid={error ? true : undefined}>
        <span className="ap-combo__value">
          {icon}
          <span><b>{current?.label ?? placeholder}</b><span className="ap-combo__sub">{current?.sub ?? placeholderSub}</span></span>
        </span>
        <ChevronDownIcon width={18} height={18} />
      </button>
      {open && (
        <div className="ap-combo__list">
          <label className="ap-combo__search">
            <SearchIcon width={16} height={16} />
            <input autoFocus placeholder={searchPlaceholder} value={query} onChange={(e) => setQuery(e.target.value)}
              aria-label={searchPlaceholder} onKeyDown={(e) => e.key === 'Escape' && setOpen(false)} />
          </label>
          <div className="ap-combo__scroll" role="listbox" aria-labelledby={`${id}-label`}>
            {shown.map((o) => (
              <button key={o.value} type="button" role="option" aria-selected={o.value === value}
                className={cn('ap-combo__opt', o.value === value && 'is-on')}
                onClick={() => { onChange(o.value); setOpen(false); setQuery(''); }}>
                <b>{o.label}</b><span className="ap-combo__sub">{o.sub}</span>
              </button>
            ))}
            {shown.length === 0 && (
              <div className="ap-empty ap-empty--sm"><div className="ap-empty__icon" aria-hidden="true"><SearchIcon /></div>
                <p className="ap-empty__title">{emptyTitle}</p><p className="ap-empty__text">{emptyText}</p></div>
            )}
          </div>
        </div>
      )}
      {error && <p id={`${id}-error`} className="ap-field__error">{error}</p>}
    </div>
  );
}

export const parseMoney = (text: string) => Number(text.replace(/\D/g, '').slice(0, 12)) || 0;
export const formatMoney = (value: number) => (value ? new Intl.NumberFormat('id-ID').format(value) : '');

export function MoneyInput({ value, onChange, label, tone = 'line', invalid, placeholder = '0' }: {
  value: number;
  onChange: (value: number) => void;
  label: string;
  tone?: 'line' | 'soft';
  invalid?: boolean;
  placeholder?: string;
}) {
  return (
    <label className={cn('ap-money', tone === 'soft' && 'ap-money--soft')} data-invalid={invalid || undefined}>
      <span aria-hidden="true">Rp</span>
      <input inputMode="numeric" placeholder={placeholder} aria-label={label} aria-invalid={invalid || undefined}
        value={formatMoney(value)} onChange={(e) => onChange(parseMoney(e.target.value))} />
    </label>
  );
}

export function ToggleRow({ title, description, checked, defaultChecked, onChange }: {
  title: string;
  description?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
}) {
  return (
    <label className="ap-toggle-row">
      <span><b>{title}</b>{description && <span className="ap-field__hint">{description}</span>}</span>
      <input type="checkbox" role="switch" checked={checked} defaultChecked={defaultChecked} onChange={onChange && ((e) => onChange(e.target.checked))} />
    </label>
  );
}
