import Link from 'next/link';
import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from 'react';

import { cn } from './cn';

export type ButtonVariant = 'primary' | 'dark' | 'ghost' | 'soft' | 'danger' | 'dashed';
export type ButtonSize = 'sm' | 'md' | 'lg';

type ButtonStyle = { variant?: ButtonVariant; size?: ButtonSize; block?: boolean };

export function buttonClass({ variant = 'primary', size = 'md', block }: ButtonStyle, extra?: string): string {
  return cn(
    'ap-btn',
    variant !== 'primary' && `ap-btn--${variant}`,
    size !== 'md' && `ap-btn--${size}`,
    block && 'ap-btn--block',
    extra,
  );
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & ButtonStyle & {
  loading?: boolean;
  icon?: ReactNode;
};

export function Button({ variant, size, block, loading, icon, className, children, disabled, type = 'button', ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClass({ variant, size, block }, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <span className="ap-spinner" aria-hidden="true" /> : icon}
      {children}
    </button>
  );
}

export function ButtonLink({ variant, size, block, className, ...rest }: ComponentProps<typeof Link> & ButtonStyle) {
  return <Link className={buttonClass({ variant, size, block }, className)} {...rest} />;
}

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  label: string;
  variant?: 'surface' | 'soft' | 'active' | 'subtle';
  count?: number;
};

export function IconButton({ label, variant = 'surface', count, className, children, type = 'button', ...rest }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      className={cn(
        'ap-icon-btn',
        variant === 'soft' && 'ap-icon-btn--soft',
        variant === 'active' && 'ap-icon-btn--active',
        variant === 'subtle' && 'ap-icon-btn--sm',
        className,
      )}
      {...rest}
    >
      {children}
      {!!count && <span className="ap-count" aria-hidden="true">{count > 99 ? '99+' : count}</span>}
    </button>
  );
}
