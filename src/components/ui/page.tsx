import Link from 'next/link';
import type { ReactNode } from 'react';

import { Tag } from './badge';

/** In-shell page header (design: tag, h1, caption, underline tabs, actions on the right). */
export function PageHead({ tag, title, lead, tabs, actions }: { tag?: ReactNode; title: string; lead?: ReactNode; tabs?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="phead">
      <div className="phead__text">
        {tag && <Tag>{tag}</Tag>}
        <h1 className="ap-page-title">{title}</h1>
        {lead && <span className="cap phead__lead">{lead}</span>}
        {tabs}
      </div>
      {actions && <div className="phead__actions">{actions}</div>}
    </div>
  );
}

/** Underline tabs that navigate (design `.utabs`). */
export function NavTabs({ label, items, active }: { label: string; items: { href: string; label: string }[]; active: string }) {
  return (
    <nav className="ap-tabs phead__tabs" aria-label={label}>
      {items.map((i) => (
        <Link key={i.href} href={i.href} className="ap-tabs__item" aria-current={i.href === active ? 'page' : undefined}>{i.label}</Link>
      ))}
    </nav>
  );
}
