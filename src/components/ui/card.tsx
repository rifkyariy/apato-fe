import type { HTMLAttributes, ReactNode } from 'react';

import { cn } from './cn';

type CardProps = HTMLAttributes<HTMLElement> & {
  size?: 'md' | 'lg';
  tone?: 'surface' | 'subtle';
  as?: 'div' | 'section' | 'article';
};

export function Card({ size = 'md', tone = 'surface', as: Tag = 'div', className, ...rest }: CardProps) {
  return <Tag className={cn('ap-card', size === 'lg' && 'ap-card--lg', tone === 'subtle' && 'ap-card--subtle', className)} {...rest} />;
}

export function CardHeader({ title, caption, action }: { title: ReactNode; caption?: ReactNode; action?: ReactNode }) {
  return (
    <div className="ap-card__head">
      <div>
        <h2 className="ap-card__title">{title}</h2>
        {caption && <p className="ap-card__caption">{caption}</p>}
      </div>
      {action}
    </div>
  );
}

export function Tile({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('ap-tile', className)} {...rest} />;
}

export function Stat({ label, value }: { label: ReactNode; value: ReactNode }) {
  return (
    <div>
      <div className="ap-stat__label">{label}</div>
      <div className="ap-stat__value">{value}</div>
    </div>
  );
}
