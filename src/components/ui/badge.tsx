import type { HTMLAttributes, ReactNode } from 'react';

import { cn } from './cn';

export type Tone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger';

export function Chip({ tone = 'neutral', className, ...rest }: HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
  return <span className={cn('ap-chip', tone !== 'neutral' && `ap-chip--${tone}`, className)} {...rest} />;
}

export function Tag({ tone = 'dark', className, ...rest }: HTMLAttributes<HTMLSpanElement> & { tone?: 'dark' | 'danger' | 'accent' }) {
  return <span className={cn('ap-tag', tone !== 'dark' && `ap-tag--${tone}`, className)} {...rest} />;
}

export type RoomStatus = 'paid' | 'due' | 'late' | 'empty' | 'repair';

export function StatusDot({ status, label }: { status: RoomStatus; label?: string }) {
  return <span className={cn('ap-dot', `ap-dot--${status}`)} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} />;
}

export function Avatar({ name, src, size = 'md', square, className }: {
  name: string;
  src?: string;
  size?: 'sm' | 'md';
  square?: boolean;
  className?: string;
}) {
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('');
  return (
    <span className={cn('ap-avatar', size === 'sm' && 'ap-avatar--sm', square && 'ap-avatar--square', className)} title={name}>
      {src ? <img src={src} alt={name} /> : <span aria-hidden="true">{initials}</span>}
      {!src && <span className="sr-only">{name}</span>}
    </span>
  );
}

export function Tooltip({ tip, children, className }: { tip: string; children: ReactNode; className?: string }) {
  return <span className={cn('ap-tip', className)} data-tip={tip}>{children}</span>;
}
