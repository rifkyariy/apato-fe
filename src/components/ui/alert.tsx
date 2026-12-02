import type { ReactNode } from 'react';

import { cn } from './cn';
import { CheckCircleIcon, ErrorIcon, InfoIcon, WarningIcon } from './icons';

export type FeedbackTone = 'info' | 'success' | 'warning' | 'danger';

export const feedbackIcons: Record<FeedbackTone, (p: { className?: string }) => ReactNode> = {
  info: InfoIcon,
  success: CheckCircleIcon,
  warning: WarningIcon,
  danger: ErrorIcon,
};

export function Alert({ tone = 'info', title, solid, action, className, children }: {
  tone?: FeedbackTone;
  title?: ReactNode;
  solid?: boolean;
  action?: ReactNode;
  className?: string;
  children?: ReactNode;
}) {
  const Icon = feedbackIcons[tone];
  return (
    <div
      role={tone === 'danger' || tone === 'warning' ? 'alert' : 'status'}
      className={cn('ap-alert', tone !== 'info' && `ap-alert--${tone}`, solid && 'ap-alert--solid', className)}
    >
      <Icon className="ap-alert__icon" />
      <div className="ap-alert__body">
        {title && <strong className="ap-alert__title">{title}</strong>}
        {children}
      </div>
      {action}
    </div>
  );
}
