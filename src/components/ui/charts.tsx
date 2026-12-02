import type { CSSProperties, ReactNode } from 'react';

import { ChartIcon } from './icons';

type Series = { name: string; color: string; dashed?: boolean };

/** Line chart with hover tooltips per column (design `.lc`); values are plain numbers, `format` labels them. */
export function LineChart({ label, labels, series, values, format, min = 0, height = 200, emptyTitle, emptyText, emptyAction }: {
  label: string;
  labels: string[];
  series: Series[];
  values: number[][];
  format: (v: number) => string;
  min?: number;
  height?: number;
  /** Empty state (no data yet): title, one line, and the action that creates the first data point. */
  emptyTitle?: string;
  emptyText?: string;
  emptyAction?: ReactNode;
}) {
  if (!labels.length) return <ChartEmpty height={height} title={emptyTitle} text={emptyText} action={emptyAction} />;
  const peak = Math.max(...values.flat());
  const step = niceStep((peak - min) / 3);
  const max = min + step * Math.max(1, Math.ceil((peak - min) / step));
  const ticks = Array.from({ length: Math.round((max - min) / step) + 1 }, (_, i) => min + i * step);
  const x = (i: number) => ((i + 0.5) / labels.length) * 100;
  const y = (v: number) => 100 - ((v - min) / (max - min)) * 100;

  return (
    <div className="lc" role="img" aria-label={label}>
      <div className="lc__plot" style={{ height }}>
        {ticks.map((t) => <span key={t} className="lc__g" style={{ bottom: `${100 - y(t)}%` }}><i>{format(t)}</i></span>)}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {series.map((s, si) => (
            <polyline key={s.name} fill="none" stroke={s.color} strokeWidth="2.5" vectorEffect="non-scaling-stroke"
              strokeDasharray={s.dashed ? '6 4' : undefined} strokeLinejoin="round"
              points={values.map((row, i) => `${x(i)},${y(row[si])}`).join(' ')} />
          ))}
        </svg>
        <div className="lc__zones" style={{ gridTemplateColumns: `repeat(${labels.length}, 1fr)` }}>
          {labels.map((l, i) => (
            <div key={l + i} className="lc__hz" tabIndex={0}>
              {series.map((s, si) => <i key={s.name} className="lc__dot" style={{ bottom: `${100 - y(values[i][si])}%`, borderColor: s.color }} />)}
              <span className="lc__tip" style={{ '--x': i < labels.length / 2 ? '0' : '-100%' } as CSSProperties}>
                <b>{l}</b>
                {series.map((s, si) => <span key={s.name}><i style={{ background: s.color }} />{s.name} {format(values[i][si])}</span>)}
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="lc__x" style={{ gridTemplateColumns: `repeat(${labels.length}, 1fr)` }}>
        {labels.map((l, i) => <span key={l + i} className={i === labels.length - 1 ? 'on' : undefined}>{l}</span>)}
      </div>
    </div>
  );
}

function niceStep(raw: number): number {
  const p = 10 ** Math.floor(Math.log10(raw || 1));
  return [1, 2, 2.5, 5, 10].map((m) => m * p).find((s) => s >= raw) ?? 10 * p;
}

export function Legend({ items }: { items: { name: string; color: string }[] }) {
  return (
    <div className="legend">
      {items.map((i) => <span key={i.name}><i style={{ background: i.color }} />{i.name}</span>)}
    </div>
  );
}

/** Proportional bar (design `.stack`). */
export function StackBar({ items, label }: { items: { name: string; amount: number; color: string }[]; label: string }) {
  return (
    <div className="stackbar" role="img" aria-label={label}>
      {items.map((i) => <i key={i.name} style={{ flex: i.amount, background: i.color }} />)}
    </div>
  );
}

export function Donut({ items, center, label }: { items: { name: string; amount: number; color: string }[]; center: ReactNode; label: string }) {
  const total = items.reduce((t, i) => t + i.amount, 0);
  if (!total) return <div className="donut donut--empty" role="img" aria-label={label}><div>{center}</div></div>;
  const ends = items.map((_, n) => items.slice(0, n + 1).reduce((t, i) => t + i.amount, 0) / total * 100);
  const stops = items.map((i, n) => `${i.color} ${ends[n - 1] ?? 0}% ${ends[n]}%`);
  return (
    <div className="donut" role="img" aria-label={label} style={{ background: `conic-gradient(${stops.join(', ')})` }}>
      <div>{center}</div>
    </div>
  );
}

/** Ghost chart: faint grid and a dashed sample line behind a short note, so the empty card still reads as a chart. */
function ChartEmpty({ height, title = 'Catat transaksi pertamamu', text = 'Grafik terisi otomatis setelah ada transaksi tercatat.', action }: {
  height: number; title?: string; text?: string; action?: ReactNode;
}) {
  return (
    <div className="lc-empty" style={{ minHeight: height }}>
      <span className="lc-empty__ico" aria-hidden="true"><ChartIcon /></span>
      <b>{title}</b>
      <span className="cap">{text}</span>
      {action}
    </div>
  );
}
