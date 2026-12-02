'use client';

import Link from 'next/link';
import { createPortal } from 'react-dom';
import { usePathname, useSearchParams } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

import {
  Button, ChevronRightIcon, ExitIcon, FormPreloader, CloseIcon, cn, DoorIcon, HomeIcon, IconButton, LayoutIcon, MenuIcon, PinIcon, SettingsIcon,
  SidebarIcon, StatsIcon, Tag, UsersIcon, WalletIcon, WrenchIcon,
} from '@/components/ui';
import { useLocalStore } from '@/lib/local-store';
import { initials, propertyAvatarClass } from '@/lib/property-avatar';
import { routes } from '@/lib/routes';

import { AccountMenu, NotifBell, SearchBox, useDismiss, type PlanUsage } from './top-bar';

import './app-shell.css';

export type ShellProperty = { id: string; name: string; rooms: number };

type DockState = { open: boolean | null; toggle: () => void; close: () => void; pinned: boolean; togglePin: () => void };
const DockContext = createContext<DockState>({ open: null, toggle: () => {}, close: () => {}, pinned: false, togglePin: () => {} });
export const useDock = () => useContext(DockContext);

const MAX_PINNED = 2;
const NO_PINS: string[] | null = null;

export function AppShell({ user, properties, dockBadge, logoutAction, plan, children }: {
  user: { name: string; email: string };
  properties: ShellProperty[];
  dockBadge?: number;
  plan?: PlanUsage;
  logoutAction: () => Promise<void>;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const activeProperty = useSearchParams().get('property');
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [dockOpen, setDockOpen] = useState<boolean | null>(null);
  const [pinned, setPinned] = useLocalStore('ap_dock_pinned', false);

  const [lastPath, setLastPath] = useState(pathname + activeProperty);
  if (lastPath !== pathname + activeProperty) {
    setLastPath(pathname + activeProperty);
    setDrawer(false);
  }

  useEffect(() => {
    if (!drawer) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setDrawer(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawer]);

  const dock: DockState = {
    open: dockOpen,
    toggle: () => setDockOpen((o) => !(o ?? (pinned || window.matchMedia('(min-width: 1600px)').matches))),
    close: () => setDockOpen(false),
    pinned,
    togglePin: () => setPinned(!pinned),
  };
  const onDashboard = pathname === routes.dashboard;
  const firstProperty = properties[0]?.id;
  const nav = [
    { href: routes.dashboard, label: 'Ringkasan', icon: <LayoutIcon />, on: onDashboard && !activeProperty },
    { href: `${routes.dashboard}?property=${firstProperty}`, label: 'Beranda', icon: <HomeIcon />, on: onDashboard && !!activeProperty },
    { href: routes.rooms, label: 'Kamar', icon: <DoorIcon />, on: pathname.startsWith(routes.rooms) },
    { href: routes.tenants, label: 'Penyewa', icon: <UsersIcon />, on: pathname.startsWith(routes.tenants) },
    { href: routes.maintenance, label: 'Perbaikan', icon: <WrenchIcon />, on: pathname.startsWith(routes.maintenance) },
    { href: routes.finance, label: 'Keuangan', icon: <WalletIcon />, on: pathname.startsWith(routes.finance) },
  ];
  const account = [
    { href: routes.team, label: 'Tim', icon: <UsersIcon />, on: pathname.startsWith(routes.team) },
    { href: routes.settings, label: 'Pengaturan', icon: <SettingsIcon />, on: pathname.startsWith(routes.settings) },
  ];

  return (
    <DockContext.Provider value={dock}>
      <div className="shell">
        {drawer && <div className="shell-scrim" onClick={() => setDrawer(false)} aria-hidden="true" />}

        <nav className={cn('side', collapsed && 'side--min', drawer && 'side--open')} aria-label="Menu utama">
          <div className="side__brand">
            <Link href={routes.dashboard} className="ap-logo" aria-label="Apato, ke Ringkasan">
              {/* eslint-disable-next-line @next/next/no-img-element -- small static SVG */}
              <img src="/apato-logo.svg" alt="" width={44} height={35} />
              <span className="side__tx" aria-hidden="true">apato</span>
            </Link>
            <IconButton label="Tutup menu" variant="subtle" className="side__close" onClick={() => setDrawer(false)}>
              <CloseIcon />
            </IconButton>
          </div>

          <div className="side__label">
            <span className="side__tx">UTAMA</span>
            <button type="button" className="side__collapse" onClick={() => setCollapsed(!collapsed)}
              aria-label={collapsed ? 'Lebarkan menu' : 'Ciutkan menu'} aria-expanded={!collapsed}>
              <SidebarIcon width={16} height={16} />
            </button>
          </div>
          {nav.map((n) => <NavItem key={n.label} {...n} />)}

          <SideProperties userKey={user.email} properties={properties} activeId={onDashboard ? activeProperty : null} />

          <div className="side__spacer" />
          <div className="side__label"><span className="side__tx">AKUN</span></div>
          {account.map((n) => <NavItem key={n.label} {...n} />)}
          <form action={logoutAction}>
            <button type="submit" className="ni ni--danger" data-tip="Keluar"><ExitIcon /><span className="side__tx">Keluar</span></button>
            <FormPreloader label="Keluar dari akun…" />
          </form>
          <AccountMenu user={user} plan={plan} />
        </nav>

        <div className="shell__col">
          <header className="top">
            <IconButton label="Buka menu" className="top__menu" onClick={() => setDrawer(true)} aria-expanded={drawer}>
              <MenuIcon />
            </IconButton>
            <SearchBox />
            <NotifBell />
            {onDashboard && (
              <button type="button" className="ap-btn ap-btn--ghost top__dock" onClick={dock.toggle} aria-controls="stats-dock">
                <StatsIcon /><span className="top__dock-label">Statistik &amp; jatuh tempo</span>
                {!!dockBadge && <Tag tone="danger">{dockBadge}</Tag>}
              </button>
            )}
          </header>
          <div className="shell__body">{children}</div>
        </div>
      </div>
    </DockContext.Provider>
  );
}

function NavItem({ href, label, icon, on }: { href: string; label: string; icon: ReactNode; on: boolean }) {
  return (
    <Link href={href} className={cn('ni', on && 'ni--on')} aria-current={on ? 'page' : undefined} data-tip={label}>
      {icon}<span className="side__tx">{label}</span>
    </Link>
  );
}


/** Sidebar property list: up to 2 pinned properties, the rest under "Lainnya" (design L3). */
function SideProperties({ userKey, properties, activeId }: { userKey: string; properties: ShellProperty[]; activeId: string | null }) {
  const [stored, setStored] = useLocalStore(`ap_pinned_props:${userKey}`, NO_PINS);
  const [menu, setMenu] = useState<'pins' | 'more' | null>(null);
  const [draft, setDraft] = useState<string[]>([]);
  // Sidebar scrolls (overflow: auto), so its menus are fixed to the viewport (portalled), next to the clicked control.
  const [at, setAt] = useState<{ top: number; left: number }>();
  const anchor = (el: HTMLElement) => { const r = el.getBoundingClientRect(); setAt({ top: r.bottom + 4, left: r.left }); };
  const closeMenu = useCallback(() => setMenu(null), []);
  useDismiss(menu !== null, closeMenu, '.ddw, .dd--side');
  if (properties.length === 0) return null;

  const pinnedIds = (stored ?? properties.map((p) => p.id)).filter((id) => properties.some((p) => p.id === id)).slice(0, MAX_PINNED);
  const shown = properties.filter((p) => pinnedIds.includes(p.id));
  const rest = properties.filter((p) => !pinnedIds.includes(p.id));
  const indexOf = (id: string) => properties.findIndex((p) => p.id === id);
  const openPins = () => { setDraft(pinnedIds); setMenu('pins'); };

  return (
    <>
      <div className="side__label">
        <span className="side__tx">PROPERTI</span>
        {properties.length > MAX_PINNED && (
          <div className="ddw">
            <button type="button" className="side__collapse side__tx" onClick={(e) => { anchor(e.currentTarget); if (menu === 'pins') setMenu(null); else openPins(); }}
              aria-expanded={menu === 'pins'} aria-label="Atur properti yang disematkan di menu" title="Atur properti yang disematkan">
              <PinIcon width={16} height={16} />
            </button>
            {menu === 'pins' && (
              createPortal(<div className="dd dd--side" style={at} aria-label="Properti di menu">
                <div className="sh">TAMPIL DI MENU (MAKS {MAX_PINNED})</div>
                {properties.map((p) => {
                  const on = draft.includes(p.id);
                  return (
                    <label key={p.id} className="ddo">
                      <input type="checkbox" checked={on} disabled={!on && draft.length >= MAX_PINNED}
                        onChange={() => setDraft(on ? draft.filter((id) => id !== p.id) : [...draft, p.id])} />
                      {p.name}
                    </label>
                  );
                })}
                <Button size="sm" onClick={() => { setStored(draft); setMenu(null); }}>Simpan</Button>
              </div>, document.body)
            )}
          </div>
        )}
      </div>
      {shown.map((p) => <PropertyLink key={p.id} property={p} index={indexOf(p.id)} on={activeId === p.id} />)}
      {rest.length > 0 && (
        <div className="ddw">
          <button type="button" className={cn('ni', rest.some((p) => p.id === activeId) && 'ni--on')} data-tip="Properti lainnya"
            aria-expanded={menu === 'more'} onClick={(e) => { anchor(e.currentTarget); setMenu(menu === 'more' ? null : 'more'); }}>
            <ChevronRightIcon /><span className="side__tx">Lainnya</span><span className="side__tx side__chip">{rest.length}</span>
          </button>
          {menu === 'more' && (
            createPortal(<div className="dd dd--side" style={at}>
              {rest.map((p) => (
                <Link key={p.id} href={`${routes.dashboard}?property=${p.id}`} className="ddo" onClick={() => setMenu(null)}>
                  <span className={cn('pav', propertyAvatarClass(indexOf(p.id)))} aria-hidden="true">{initials(p.name)}</span>{p.name}
                </Link>
              ))}
              <hr className="ddh" />
              <button type="button" className="ddo" onClick={openPins}><PinIcon width={16} height={16} />Atur properti di menu</button>
            </div>, document.body)
          )}
        </div>
      )}
    </>
  );
}

function PropertyLink({ property: p, index, on }: { property: ShellProperty; index: number; on: boolean }) {
  return (
    <Link href={`${routes.dashboard}?property=${p.id}`} className={cn('prop', on && 'prop--on')} aria-current={on ? 'page' : undefined} data-tip={p.name}>
      <span className={cn('pav pav--lg', propertyAvatarClass(index))} aria-hidden="true">{initials(p.name)}</span>
      <span className="side__tx prop__tx">
        <b>{p.name}</b>
        <span className="cap">{p.rooms} kamar</span>
      </span>
    </Link>
  );
}

/** Side panel header shared by every dock: title, pin (keeps the panel beside the content) and close. */
export function DockHead({ title, onClose, before }: { title: ReactNode; onClose: () => void; before?: ReactNode }) {
  const { pinned, togglePin } = useDock();
  return (
    <div className="dock__head">
      {before}
      <h2 className="dock__title">{title}</h2>
      <IconButton label={pinned ? 'Lepas sematan panel' : 'Sematkan panel'} variant={pinned ? 'active' : 'soft'} aria-pressed={pinned}
        className="dock__pin" onClick={togglePin}>
        <PinIcon />
      </IconButton>
      <IconButton label="Tutup panel" variant="soft" onClick={onClose}><CloseIcon /></IconButton>
    </div>
  );
}

/** Right-hand panel (design `.dock`). `open` null = default (shown only on wide screens). */
export function SideDock({ label, open, id, children }: { label: string; open: boolean | null; id?: string; children: ReactNode }) {
  const { pinned } = useDock();
  return (
    <aside id={id} aria-label={label}
      className={cn('dock', open === true && 'dock--open', open === false && 'dock--closed', pinned && 'dock--pinned')}>
      {children}
    </aside>
  );
}

export function StatsDock({ children }: { children: ReactNode }) {
  const { open, close } = useDock();
  return (
    <SideDock id="stats-dock" label="Statistik dan jatuh tempo" open={open}>
      <DockHead title="Statistik" onClose={close} />
      {children}
    </SideDock>
  );
}
