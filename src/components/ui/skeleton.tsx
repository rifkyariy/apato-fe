import type { CSSProperties } from 'react';

import { cn } from './cn';

/** One shimmering placeholder block. */
export function Bone({ w = '100%', h = 16, r, className }: { w?: number | string; h?: number; r?: number; className?: string }) {
  return <span className={cn('ap-bone', className)} style={{ width: w, height: h, borderRadius: r } as CSSProperties} />;
}

const Head = ({ tabs }: { tabs?: boolean }) => (
  <div className="sk-head">
    {tabs && <div className="sk-row"><Bone w={120} h={36} r={12} /><Bone w={120} h={36} r={12} /><Bone w={96} h={36} r={12} /></div>}
    <Bone w={220} h={40} r={12} />
    <Bone w={280} h={14} />
  </div>
);
const Stats = ({ n = 4 }: { n?: number }) => (
  <div className="sk-grid" style={{ '--sk-cols': n } as CSSProperties}>
    {Array.from({ length: n }, (_, i) => (
      <div key={i} className="ap-card sk-card"><Bone w={80} h={12} /><Bone w={64} h={36} r={10} /><Bone w={120} h={12} /></div>
    ))}
  </div>
);
const Rows = ({ n = 6 }: { n?: number }) => (
  <div className="ap-card sk-card">
    <Bone w={180} h={20} />
    {Array.from({ length: n }, (_, i) => (
      <div key={i} className="sk-row sk-row--line"><Bone w={36} h={36} r={18} /><div className="sk-col"><Bone w="40%" h={14} /><Bone w="25%" h={12} /></div><Bone w={88} h={28} r={999} /></div>
    ))}
  </div>
);
const Tiles = ({ n = 12 }: { n?: number }) => (
  <div className="ap-card sk-card">
    <Bone w={120} h={20} />
    <div className="sk-tiles">{Array.from({ length: n }, (_, i) => <Bone key={i} h={88} r={16} />)}</div>
  </div>
);

export type SkeletonLayout = 'dashboard' | 'rooms' | 'table' | 'board' | 'calendar' | 'form' | 'settings' | 'cards';

/** Page-shaped loading frame shown inside the content area while a screen loads. */
export function PageSkeleton({ layout = 'cards' }: { layout?: SkeletonLayout }) {
  return (
    <div className="dash sk" aria-busy="true" aria-label="Memuat halaman">
      {layout === 'dashboard' && <>
        <div className="sk-row"><Bone w={140} h={36} r={12} /><Bone w={120} h={36} r={12} /><Bone w={120} h={36} r={12} /></div>
        <Bone h={200} r={24} />
        <Stats />
        <Tiles n={8} />
      </>}
      {layout === 'rooms' && <><Head tabs /><Tiles n={12} /><Tiles n={6} /></>}
      {layout === 'table' && <><Head tabs /><Stats n={3} /><Rows /></>}
      {layout === 'board' && <>
        <Head tabs /><Stats />
        <div className="sk-grid" style={{ '--sk-cols': 5 } as CSSProperties}>
          {Array.from({ length: 5 }, (_, i) => <div key={i} className="sk-col"><Bone h={24} w="60%" /><Bone h={96} r={16} /><Bone h={96} r={16} /></div>)}
        </div>
      </>}
      {layout === 'calendar' && <><Head tabs /><div className="ap-card sk-card">{Array.from({ length: 8 }, (_, i) => <div key={i} className="sk-row"><Bone w={40} h={16} /><Bone h={40} r={12} /></div>)}</div></>}
      {layout === 'form' && <><Head /><div className="ap-card sk-card">{Array.from({ length: 5 }, (_, i) => <div key={i} className="sk-col"><Bone w={120} h={12} /><Bone h={48} r={12} /></div>)}</div></>}
      {layout === 'settings' && <><Head /><div className="sk-row sk-row--top"><div className="ap-card sk-card sk-side">{Array.from({ length: 5 }, (_, i) => <Bone key={i} h={36} r={12} />)}</div><div className="sk-col sk-grow"><Rows n={3} /><Rows n={3} /></div></div></>}
      {layout === 'cards' && <><Head /><Stats /><div className="sk-grid" style={{ '--sk-cols': 2 } as CSSProperties}><Rows n={3} /><Rows n={3} /></div></>}
    </div>
  );
}
