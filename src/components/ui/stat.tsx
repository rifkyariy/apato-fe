import type { ReactNode } from 'react';

import { SAMPLE } from '@/lib/sample';

import { Card } from './card';
import { cn } from './cn';

/** Marks numbers that come from sample data (no backend yet, see BACKEND-GAPS.md). */
export function SampleBadge({ title = 'Fitur ini belum tersedia di server; angka ini contoh.' }: { title?: string }) {
  if (!SAMPLE) return null;
  return <span className="sample-badge" title={title}>Data contoh</span>;
}

/** Design stat card: caption + icon, a big number, then a chip/meter. */
/** `empty` = no data yet: shows a muted dash and that hint instead of `children`. */
export function StatCard({ label, icon, sample, empty, className, children }: {
  label: string; icon: ReactNode; sample?: boolean; empty?: string; className?: string; children?: ReactNode;
}) {
  return (
    <Card className={cn('stat', empty && 'stat--empty', className)}>
      <div className="stat__head">
        <span className="cap">{label}</span>
        {sample ? <SampleBadge /> : null}
        <span className="stat__ico" aria-hidden="true">{icon}</span>
      </div>
      {empty ? <><span className="stat__none">0</span><span className="cap">{empty}</span></> : children}
    </Card>
  );
}

export function Meter({ percent, label, thin, tone }: { percent: number; label: string; thin?: boolean; tone?: 'danger' }) {
  return (
    <div className={cn('meter', thin && 'meter--thin')} role="img" aria-label={label}>
      <div className={cn('meter__fill', tone === 'danger' ? 'meter__fill--danger' : 'ap-hatch')} style={{ width: `${Math.min(100, percent)}%` }} />
    </div>
  );
}
