'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState, useTransition, type FocusEvent } from 'react';
import { createPortal } from 'react-dom';

import {
  Avatar, SparkIcon, BellIcon, ChevronDownIcon, CloseIcon, Meter, HistoryIcon, cn, DoorIcon, EmptyState, SampleBadge, IconButton, ReceiptBellIcon, SearchIcon, SegmentedControl, UsersIcon, WalletIcon,
} from '@/components/ui';
import { matchesFilter, NOTIF_FILTERS, NotifIcon, useNotifRead, type NotifFilter } from '@/features/notifications/notif-parts';
import { SAMPLE_NOTIFS } from '@/features/notifications/sample-data';
import { searchAction, type SearchHit } from '@/features/search/actions';
import { useLocalStore } from '@/lib/local-store';
import { routes } from '@/lib/routes';

const QUICK = [
  { label: 'Catat bayar', href: `${routes.bills}?panel=pay`, icon: <WalletIcon /> },
  { label: 'Tambah penyewa', href: `${routes.tenants}?panel=new`, icon: <UsersIcon /> },
  { label: 'Buat tagihan', href: `${routes.bills}?panel=new`, icon: <ReceiptBellIcon /> },
  { label: 'Kamar kosong', href: `${routes.rooms}?status=empty`, icon: <DoorIcon /> },
];
const NO_RECENT: SearchHit[] = [];

/** Closes a portalled popover on a click outside `keep` (CSS selector of trigger + popover) or Esc. */
export function useDismiss(open: boolean, close: () => void, keep: string) {
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => { if (!(e.target instanceof Element && e.target.closest(keep))) close(); };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('pointerdown', onDown); window.removeEventListener('keydown', onKey); };
  }, [open, close, keep]);
}

/** Closes a popover when focus leaves its wrapper (click outside, Tab away). */
const leaving = (close: () => void) => (e: FocusEvent<HTMLElement>) => {
  if (!e.currentTarget.contains(e.relatedTarget)) close();
};

export function SearchBox() {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [pending, start] = useTransition();
  const [recent, setRecent] = useLocalStore('ap_recent_search', NO_RECENT);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (q.trim().length < 2) return;
    const t = setTimeout(() => start(async () => setHits(await searchAction(q))), 250);
    return () => clearTimeout(t);
  }, [q]);

  const go = (hit: SearchHit) => {
    setRecent([hit, ...recent.filter((r) => r.id !== hit.id)].slice(0, 5));
    setOpen(false);
    setQ('');
    router.push(hit.href);
  };
  const searching = q.trim().length >= 2;

  return (
    <div className="sbox" onBlur={leaving(() => setOpen(false))} onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <label className="search">
        <SearchIcon />
        <input ref={input} aria-label="Cari" placeholder="Cari penyewa, kamar, transaksi…" value={q}
          onFocus={() => setOpen(true)} onChange={(e) => { setQ(e.target.value); setOpen(true); }}
          onKeyDown={(e) => e.key === 'Enter' && hits[0] && go(hits[0])} />
        <kbd className="kbd">Ctrl K</kbd>
      </label>
      {open && (
        <div className="sdrop" aria-label="Pencarian cepat">
          {searching ? (
            <>
              <div className="sh">PENYEWA</div>
              {hits.map((h) => (
                <button key={h.id} type="button" className="hist" onClick={() => go(h)}>
                  <UsersIcon /><span>{h.label}</span><span className="cap">{h.sub}</span>
                </button>
              ))}
              {pending ? <span className="cap">Mencari…</span>
                : hits.length === 0 && <span className="cap">Tidak ada penyewa yang cocok dengan “{q.trim()}”.</span>}
            </>
          ) : (
            <>
              <div className="sh">AKSES CEPAT</div>
              <div className="qgrid">
                {QUICK.map((a) => <Link key={a.label} href={a.href} className="qa" onClick={() => setOpen(false)}>{a.icon}{a.label}</Link>)}
              </div>
              <div className="sh">PENCARIAN TERAKHIR{recent.length > 0 && <button type="button" className="lnk" onClick={() => setRecent([])}>Hapus semua</button>}</div>
              {recent.length === 0 && <span className="cap sdrop__none">Belum ada pencarian. Ketik nama penyewa untuk mulai.</span>}
              {recent.map((h) => (
                <div key={h.id} className="hist">
                  <HistoryIcon />
                  <button type="button" className="hist__go" onClick={() => go(h)}>{h.label}</button>
                  <span className="cap">Penyewa</span>
                  <button type="button" className="hist__x" aria-label={`Hapus ${h.label} dari riwayat`}
                    onClick={() => setRecent(recent.filter((r) => r.id !== h.id))}><CloseIcon /></button>
                </div>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}

export function NotifBell() {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<NotifFilter>('all');
  const { unread, isUnread, markAll } = useNotifRead();
  const list = SAMPLE_NOTIFS.filter((n) => matchesFilter(n.cat, filter));

  return (
    <div className="nbox" onBlur={leaving(() => setOpen(false))} onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <button type="button" className="ib" aria-label={`Notifikasi, ${unread.length} belum dibaca`} aria-expanded={open} onClick={() => setOpen(!open)}>
        <BellIcon />
        {unread.length > 0 && <span className="nbadge">{unread.length}</span>}
      </button>
      {open && (
        <div className="ndrop" aria-label="Notifikasi">
          <div className="ndrop__head">
            <b>Notifikasi</b>
            <SampleBadge />
            <button type="button" className="lnk" onClick={markAll}>Tandai dibaca</button>
            <IconButton label="Tutup notifikasi" variant="subtle" onClick={() => setOpen(false)}><CloseIcon /></IconButton>
          </div>
          <SegmentedControl label="Kategori notifikasi" tone="soft" options={[...NOTIF_FILTERS.slice(0, 3)]} value={filter} onChange={setFilter} />
          <div className="nlist">
            {list.length === 0 && <EmptyState size="sm" icon={<BellIcon />} title="Belum ada notifikasi"
              text="Pembayaran, laporan kerusakan, dan ajuan sewa akan muncul di sini." />}
            {list.map((n) => (
              <Link key={n.id} href={n.href} className={cn('nitem', isUnread(n.id) && 'unread')} onClick={() => setOpen(false)}>
                <NotifIcon cat={n.cat} />
                <div><div>{n.title}</div><div className="cap">{n.sub}</div><div className="cap">{n.group} · {n.time}</div></div>
              </Link>
            ))}
          </div>
          <Link href={routes.notifications} className="ap-btn ap-btn--soft" onClick={() => setOpen(false)}>Lihat semua notifikasi</Link>
        </div>
      )}
    </div>
  );
}

export type PlanUsage = { name: string; isTrial: boolean; roomLimit: number; roomsUsed: number; trialDaysLeft: number | null; properties: number; maxProperties: number };

/** Sidebar footer: "avatar Name · Starter" opens upward with plan usage and an upgrade button. */
export function AccountMenu({ user, plan }: { user: { name: string; email: string }; plan?: PlanUsage }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, close, '.acct, .acct__pop');
  // Fixed to the viewport: the sidebar scrolls (overflow: auto) and would clip a normal popover.
  const [pos, setPos] = useState<{ left: number; bottom: number }>();
  const toggle = (btn: HTMLButtonElement) => {
    const r = btn.getBoundingClientRect();
    setPos({ left: r.right + 12, bottom: window.innerHeight - r.bottom });
    setOpen(!open);
  };
  const left = plan ? Math.max(0, plan.roomLimit - plan.roomsUsed) : 0;
  const pct = plan?.roomLimit ? Math.round((plan.roomsUsed / plan.roomLimit) * 100) : 0;
  const propsFull = !!plan && plan.properties >= plan.maxProperties;
  const tone = !plan ? 'ok' : left === 0 || propsFull ? 'full' : pct >= 80 ? 'near' : 'ok';
  return (
    <div className="acct">
      {open && createPortal(
        <div className="acct__pop" style={pos} role="dialog" aria-label="Akun dan paket">
          <div className="acct__who"><b>{user.name}</b><span className="cap">{user.email}</span></div>
          {plan && (
            <div className="acct__plan">
              <div className="row row--between"><b>Paket {plan.name}</b>{plan.isTrial && plan.trialDaysLeft !== null && <span className="cap">Gratis {plan.trialDaysLeft} hari lagi</span>}</div>
              <div className="row row--between cap"><span>Kamar</span><span>{plan.roomsUsed} / {plan.roomLimit}</span></div>
              <Meter thin percent={pct} label={`${pct}% kamar terpakai`} tone={tone === 'full' ? 'danger' : undefined} />
              {left === 0 && <span className="cap acct__warn">Kuota kamar habis.</span>}
              <div className="row row--between cap"><span>Properti</span><span>{plan.properties} / {plan.maxProperties}</span></div>
              <Meter thin percent={(plan.properties / plan.maxProperties) * 100} label="Properti terpakai"
                tone={plan.properties >= plan.maxProperties ? 'danger' : undefined} />
              {plan.properties >= plan.maxProperties && <span className="cap acct__warn">Batas properti tercapai.</span>}
              <Link href={routes.upgrade} className="ap-btn ap-btn--sm acct__cta" onClick={() => setOpen(false)}><SparkIcon />Upgrade paket</Link>
            </div>
          )}
        </div>,
        document.body,
      )}
      <button type="button" className="acct__btn" aria-expanded={open} aria-haspopup="dialog" data-tip={user.name} onClick={(e) => toggle(e.currentTarget)}>
        <Avatar name={user.name} size="sm" className="ap-avatar--ink" />
        <span className="side__tx acct__name"><b>{user.name}</b>{plan && <span className={cn('acct__tier', `acct__tier--${tone}`)}> · {plan.name}</span>}</span>
        <ChevronDownIcon width={14} height={14} className="side__tx" />
      </button>
    </div>
  );
}
