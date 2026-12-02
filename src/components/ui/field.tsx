'use client';

import { useId, useState, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react';

import { cn } from './cn';
import { ErrorIcon, EyeIcon, EyeOffIcon } from './icons';

type FieldShellProps = {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  className?: string;
  children: ReactNode;
};

export function FieldShell({ id, label, hint, error, className, children }: FieldShellProps) {
  return (
    <div className={cn('ap-field', className)}>
      <label className="ap-field__label" htmlFor={id}>{label}</label>
      <div className="ap-field__control">{children}</div>
      {error ? (
        <p id={`${id}-error`} className="ap-field__error"><ErrorIcon />{error}</p>
      ) : hint ? (
        <p id={`${id}-hint`} className="ap-field__hint">{hint}</p>
      ) : null}
    </div>
  );
}

function a11y(id: string, error?: string, hint?: string) {
  return {
    id,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? `${id}-error` : hint ? `${id}-hint` : undefined,
  } as const;
}

type BaseFieldProps = { label: string; hint?: string; error?: string; className?: string };

export function TextField({ label, hint, error, className, id, ...input }: BaseFieldProps & InputHTMLAttributes<HTMLInputElement>) {
  const autoId = useId();
  const fieldId = id ?? input.name ?? autoId;
  return (
    <FieldShell id={fieldId} label={label} hint={hint} error={error} className={className}>
      <input className="ap-input" {...a11y(fieldId, error, hint)} {...input} />
    </FieldShell>
  );
}

export function PasswordField({ label, hint, error, className, id, ...input }: BaseFieldProps & Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>) {
  const autoId = useId();
  const fieldId = id ?? input.name ?? autoId;
  const [visible, setVisible] = useState(false);
  return (
    <FieldShell id={fieldId} label={label} hint={hint} error={error} className={className}>
      <input className="ap-input" type={visible ? 'text' : 'password'} {...a11y(fieldId, error, hint)} {...input} />
      <button
        type="button"
        className="ap-field__suffix"
        onClick={() => setVisible(!visible)}
        aria-label={visible ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
        aria-pressed={visible}
      >
        {visible ? <EyeOffIcon /> : <EyeIcon />}
      </button>
    </FieldShell>
  );
}


export function TextareaField({ label, hint, error, className, id, ...area }: BaseFieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const autoId = useId();
  const fieldId = id ?? area.name ?? autoId;
  return (
    <FieldShell id={fieldId} label={label} hint={hint} error={error} className={className}>
      <textarea className="ap-textarea" {...a11y(fieldId, error, hint)} {...area} />
    </FieldShell>
  );
}

export function Checkbox({ label, className, ...input }: { label: ReactNode } & Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>) {
  return (
    <label className={cn('ap-check', className)}>
      <input type="checkbox" {...input} />
      {label}
    </label>
  );
}

export function Toggle({ label, className, ...input }: { label: ReactNode } & Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>) {
  return (
    <label className={cn('ap-toggle', className)}>
      <input type="checkbox" role="switch" {...input} />
      {label}
    </label>
  );
}

type RadioOption = { value: string; label: ReactNode };

export function RadioPillGroup({ legend, name, options, value, defaultValue, onChange }: {
  legend: string;
  name: string;
  options: RadioOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
}) {
  return (
    <fieldset className="ap-radio-group">
      <legend className="ap-field__label" style={{ width: '100%', marginBottom: 6 }}>{legend}</legend>
      {options.map((o) => (
        <label key={o.value} className="ap-radio">
          <input
            type="radio"
            name={name}
            value={o.value}
            checked={value === undefined ? undefined : value === o.value}
            defaultChecked={defaultValue === undefined ? undefined : defaultValue === o.value}
            onChange={() => onChange?.(o.value)}
          />
          {o.label}
        </label>
      ))}
    </fieldset>
  );
}
