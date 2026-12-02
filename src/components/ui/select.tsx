'use client';

import {
  Children, isValidElement, useEffect, useId, useRef, useState, type FocusEvent, type KeyboardEvent, type ReactElement, type ReactNode,
} from 'react';

import { cn } from './cn';
import { CheckIcon, ChevronDownIcon, ErrorIcon, SearchIcon } from './icons';

type Option = { value: string; label: ReactNode; text: string };
type OptionProps = { value?: string | number; children?: ReactNode; disabled?: boolean };

/** Plain text of an option (recurses into elements so rich two-line options stay searchable). */
const textOf = (node: ReactNode): string =>
  Children.toArray(node).map((n) => (typeof n === 'string' || typeof n === 'number' ? String(n)
    : isValidElement<{ children?: ReactNode }>(n) ? textOf(n.props.children) : '')).join(' ');

/** Reads native-style `<option>` children so callers keep writing plain options. */
function readOptions(children: ReactNode): Option[] {
  return Children.toArray(children).flatMap((c) => {
    if (!isValidElement(c) || c.type !== 'option') return [];
    const p = (c as ReactElement<OptionProps>).props;
    const text = textOf(p.children);
    return p.disabled ? [] : [{ value: String(p.value ?? text), label: p.children, text }];
  });
}

export type SelectFieldProps = {
  label: string;
  hint?: string;
  error?: string;
  className?: string;
  id?: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (e: { target: { value: string; name?: string } }) => void;
  disabled?: boolean;
  required?: boolean;
  placeholder?: string;
  /** Search box in the list; on by default when there are more than 7 options. */
  searchable?: boolean;
  /** `pill` = toolbar filter (ghost pill button, label only for screen readers). */
  variant?: 'field' | 'pill';
  children: ReactNode;
};

/** Apato dropdown (design `.ddw/.dd/.ddo`): replaces the native select, keeps its API and posts `name` with forms. */
export function SelectField({
  label, hint, error, className, id, name, value, defaultValue, onChange, disabled, placeholder = 'Pilih…', searchable, variant = 'field', children,
}: SelectFieldProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const options = readOptions(children);
  const [inner, setInner] = useState(defaultValue ?? options[0]?.value ?? '');
  const selected = value ?? inner;
  const current = options.find((o) => o.value === String(selected));
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const withSearch = searchable ?? options.length > 7;
  const q = query.trim().toLowerCase();
  const shown = q ? options.filter((o) => o.text.toLowerCase().includes(q)) : options;

  useEffect(() => {
    if (open && !withSearch) list.current?.focus();
  }, [open, withSearch]);

  const openList = () => {
    setActive(Math.max(0, options.findIndex((o) => o.value === String(selected))));
    setQuery('');
    setOpen(true);
  };
  const pick = (o: Option) => {
    if (value === undefined) setInner(o.value);
    onChange?.({ target: { value: o.value, name } });
    setOpen(false);
    button.current?.focus();
  };
  const onListKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.min(shown.length - 1, Math.max(0, i + (e.key === 'ArrowDown' ? 1 : -1))));
    } else if (e.key === 'Enter' && shown[active]) {
      e.preventDefault();
      pick(shown[active]);
    } else if (e.key === 'Escape') {
      setOpen(false);
      button.current?.focus();
    }
  };
  const leave = (e: FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
  };
  const pill = variant === 'pill';

  return (
    <div className={cn('ap-sel', !pill && 'ap-field', className)} onBlur={leave}>
      {!pill && <span className="ap-field__label" id={`${fieldId}-label`}>{label}</span>}
      <button ref={button} type="button" id={fieldId} disabled={disabled}
        className={cn(pill ? 'ap-btn ap-btn--ghost ap-sel__pill' : 'ap-sel__btn', !current && 'ap-sel__btn--empty')}
        aria-haspopup="listbox" aria-expanded={open}
        aria-label={pill ? `${label}: ${current?.text ?? placeholder}` : undefined}
        aria-labelledby={pill ? undefined : `${fieldId}-label ${fieldId}`}
        aria-describedby={error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined}
        data-invalid={error ? true : undefined}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={(e) => { if (e.key === 'ArrowDown' && !open) { e.preventDefault(); openList(); } }}>
        <span className="ap-sel__value">{current?.label ?? placeholder}</span>
        <ChevronDownIcon width={16} height={16} />
      </button>
      {name && <input type="hidden" name={name} value={selected} />}
      {open && (
        <div className="ap-sel__pop">
          {withSearch && (
            <label className="ap-combo__search">
              <SearchIcon width={16} height={16} />
              <input autoFocus placeholder="Cari…" aria-label={`Cari ${label.toLowerCase()}`} value={query}
                onChange={(e) => { setQuery(e.target.value); setActive(0); }} onKeyDown={onListKey} />
            </label>
          )}
          <div ref={list} role="listbox" aria-label={label} tabIndex={-1} className="ap-sel__list" onKeyDown={onListKey}>
            {shown.map((o, i) => (
              <button key={o.value} type="button" role="option" aria-selected={o.value === String(selected)} tabIndex={-1}
                className={cn('ap-sel__opt', i === active && 'is-active')} onMouseEnter={() => setActive(i)} onClick={() => pick(o)}>
                <span>{o.label}</span>
                {o.value === String(selected) && <CheckIcon width={16} height={16} />}
              </button>
            ))}
            {shown.length === 0 && <span className="cap ap-sel__none">Tidak ada yang cocok dengan “{query.trim()}”.</span>}
          </div>
        </div>
      )}
      {!pill && (error ? (
        <p id={`${fieldId}-error`} className="ap-field__error"><ErrorIcon />{error}</p>
      ) : hint ? (
        <p id={`${fieldId}-hint`} className="ap-field__hint">{hint}</p>
      ) : null)}
    </div>
  );
}
