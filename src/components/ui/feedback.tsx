import type { CSSProperties, ReactNode } from 'react';

import { cn } from './cn';
import { InboxIcon } from './icons';

/** `tone="success"` = an all-clear state (nothing late, nothing broken): green icon, good news copy. */
export function EmptyState({ title, text, icon = <InboxIcon />, action, size = 'md', tone = 'neutral', className }: {
  title: ReactNode;
  text?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  size?: 'sm' | 'md';
  tone?: 'neutral' | 'success';
  className?: string;
}) {
  return (
    <div className={cn('ap-empty', size === 'sm' && 'ap-empty--sm', tone === 'success' && 'ap-empty--success', className)}>
      <div className="ap-empty__art" aria-hidden="true">
        <i className="ap-empty__spark ap-empty__spark--a" /><i className="ap-empty__spark ap-empty__spark--b" />
        <div className="ap-empty__icon">{icon}</div>
      </div>
      <div className="ap-empty__copy">
        <p className="ap-empty__title">{title}</p>
        {text && <p className="ap-empty__text">{text}</p>}
      </div>
      {action}
    </div>
  );
}

export function Skeleton({ width = '100%', height = 14, className }: { width?: CSSProperties['width']; height?: number; className?: string }) {
  return <span className={cn('ap-skeleton', className)} style={{ width, height }} aria-hidden="true" />;
}
