import Link from 'next/link';

import {
  AlertTriangleIcon, Avatar, BadgeCheckIcon, ShieldCheckIcon, BedIcon, Button, ButtonLink, Card, CheckCircle2Icon, Chip, cn, DoorIcon, EmptyState, MapPinIcon,
  ArrowRightIcon, CalendarIcon, Meter, PlusIcon, SampleBadge, StatCard, StatusDot, Tag, WalletIcon, WrenchIcon,
} from '@/components/ui';
import type { Account } from '@/domain/auth';
import { dayLabel, formatJuta, formatRupiah, monthLabel, monthName } from '@/lib/format';
import { routes } from '@/lib/routes';
import { sample } from '@/lib/sample';

import type { DashboardView } from '../dashboard-model';
import { sampleMonthlyCollected } from '../sample-data';

// ---------- Hero ----------
/** Headline sentence: guides a new account, praises a good month, and calls out a bad one plainly. */
function heroMessage({ money, occupancy }: DashboardView): { text: string; tone: 'start' | 'good' | 'bad' } {
  if (money.billed === 0) {
    if (occupancy.total === 0) return { tone: 'start', text: 'Selamat datang! Mulai dengan menambah kamar.' };
    if (occupancy.occupied === 0) return { tone: 'start', text: `${occupancy.total} kamar siap diisi. Check-in penyewa pertama.` };
    return { tone: 'start', text: `${occupancy.occupied} dari ${occupancy.total} kamar terisi. Buat tagihan ${monthName(0)}.` };
  }
  if (money.arrears > 0 && (money.collectedPercent < 80 || money.growth < 0)) {
    return { tone: 'bad', text: `Rp ${formatJuta(money.arrears)} jt belum dibayar ${money.arrearsTenants} penyewa. Baru ${money.collectedPercent}% terkumpul.` };
  }
  return { tone: 'good', text: `Terkumpul Rp ${formatJuta(money.collected)} dari ${formatJuta(money.billed)} jt, ${money.growth >= 0 ? 'naik' : 'turun'} ${Math.abs(money.growth)}% sejak ${monthName(1)}.` };
}

export function Hero({ label, view, analyticsHref }: { label: string; view: DashboardView; analyticsHref: string }) {
  const { text, tone } = heroMessage(view);
  return (
    <section className={cn('hero', tone === 'bad' && 'hero--bad')} aria-labelledby="hero-title">
      <div className="hero__ring hero__ring--a" aria-hidden="true" />
      <div className="hero__ring hero__ring--b" aria-hidden="true" />
      <div className="hero__top">
        <span className="hero__tag">{label} · {monthLabel()}</span>
        {tone === 'bad' && <Tag tone="danger">Perlu perhatian</Tag>}
        <SampleBadge />
        <Link href={analyticsHref} className="hero__arrow" aria-label="Lihat analitik detail"><ArrowRightIcon width={18} height={18} /></Link>
      </div>
      <h1 id="hero-title" className="hero__title">{text}</h1>
      <div className="hero__ctas">
        <ButtonLink href={analyticsHref} className="hero__btn">Lihat analitik detail</ButtonLink>
        <ButtonLink href={routes.bills} className="hero__btn hero__btn--glass">{tone === 'bad' ? 'Lihat tagihan telat' : 'Lihat tagihan'}</ButtonLink>
      </div>
    </section>
  );
}

export function StatCards({ view, propertiesCount }: { view: DashboardView; propertiesCount: number }) {
  const { money, occupancy, single } = view;
  return (
    <div className="stats">
      <StatCard label="Pendapatan" icon={<WalletIcon />} empty={money.billed ? undefined : 'Belum ada tagihan bulan ini'} sample>
        <span className="big">{formatJuta(money.billed)}<small> jt</small></span>
        <Chip>{single ? `${occupancy.total} kamar` : `${propertiesCount} properti`}</Chip>
      </StatCard>
      <StatCard label="Terkumpul" icon={<CheckCircle2Icon />} empty={money.billed ? undefined : 'Belum ada tagihan bulan ini'} sample>
        <span className="big">{money.collectedPercent}%</span>
        <Meter percent={money.collectedPercent} label={`${money.collectedPercent}% terkumpul`} />
      </StatCard>
      <StatCard label="Tunggakan" icon={<AlertTriangleIcon />} empty={money.billed ? undefined : 'Belum ada tagihan bulan ini'} sample>
        <span className="big">{formatJuta(money.arrears)}<small> jt</small></span>
        <Chip><StatusDot status="late" />{money.arrearsTenants} penyewa</Chip>
      </StatCard>
      <StatCard label="Okupansi" icon={<BedIcon />} empty={occupancy.total ? undefined : 'Belum ada kamar'}>
        <span className="big">{occupancy.occupied}<small> / {occupancy.total}</small></span>
        <Chip><StatusDot status="empty" />{occupancy.vacant} kosong</Chip>
      </StatCard>
    </div>
  );
}

// ---------- Onboarding checklist (B5) ----------
export function SetupChecklist({ account, firstPropertyId, checkInPropertyId }: { account: Account; firstPropertyId?: string; checkInPropertyId?: string }) {
  const o = account.onboarding;
  const q = firstPropertyId ? `?property=${firstPropertyId}` : '';
  const ci = checkInPropertyId ? `?property=${checkInPropertyId}&status=empty` : '?status=empty';
  const steps = [
    { done: true, label: 'Akun dibuat' },
    { done: o.email_verified, label: 'Verifikasi email', href: routes.verifyEmail },
    { done: o.has_property, label: 'Buat properti', href: routes.newProperty },
    { done: o.has_rooms, label: 'Tambah kamar', href: `${routes.newRooms}${q}` },
    { done: o.has_checked_in_tenant, label: 'Check-in penyewa pertama', href: `${routes.rooms}${ci}` },
  ];
  const doneCount = steps.filter((s) => s.done).length;
  const next = steps.find((s) => !s.done);
  if (!next) return null;

  // One clickable row: the whole banner opens the next step.
  return (
    <Link href={next.href ?? routes.dashboard} className="setup" aria-label={`Langkah berikutnya: ${next.label}`}>
      <div className="setup__text">
        <span className="cap">Setup {doneCount}/{steps.length} · langkah berikutnya</span>
        <b className="setup__title">{next.label}</b>
      </div>
      <div className="setup__bar" aria-hidden="true">
        {steps.map((s, i) => <span key={i} className={cn(s.done && 'is-done')} />)}
      </div>
      <span className="ap-btn ap-btn--sm setup__go">Mulai<ArrowRightIcon width={16} height={16} /></span>
    </Link>
  );
}

export function PropertyCards({ view, canAddProperty }: { view: DashboardView; canAddProperty: boolean }) {
  return (
    <section className="block" aria-labelledby="props-title">
      <div className="block__head">
        <h2 id="props-title" className="h2">Properti kamu</h2>
      </div>
      <div className="pcards">
        {view.propertyCards.map((p) => (p.rooms === 0 ? <EmptyPropertyCard key={p.id} property={p} /> : <PropertyCard key={p.id} property={p} />))}
        {canAddProperty && (
          <ButtonLink href={routes.newProperty} variant="dashed" className="pcard-add">
            <PlusIcon width={16} height={16} aria-hidden="true" />Tambah properti
          </ButtonLink>
        )}
      </div>
    </section>
  );
}

type PropertyCardData = DashboardView['propertyCards'][number];

function PropertyCardTop({ property: p }: { property: PropertyCardData }) {
  return (
    <>
      <div className="pcard__top">
        <Tag><MapPinIcon width={12} height={12} />{p.area}</Tag>
        <span className="cap">{p.rooms} kamar</span>
      </div>
      <b className="pcard__name">{p.name}</b>
    </>
  );
}

function PropertyCard({ property: p }: { property: PropertyCardData }) {
  const m = p.money;
  return (
    <Link href={`${routes.dashboard}?property=${p.id}`} className="ap-card pcard">
      <PropertyCardTop property={p} />
      <div className="pcard__occ">
        <span className="big big--md">{p.occupancyPercent}%</span><span className="cap">okupansi</span>
      </div>
      <Meter percent={p.occupancyPercent} label={`Okupansi ${p.occupancyPercent}%`} />
      {m.billed === 0 ? <span className="cap">Belum ada tagihan bulan ini.</span> : <>
      <div className="pcard__money">
        <span className="cap">Terkumpul Rp {formatJuta(m.collected)} / {formatJuta(m.billed)} jt</span>
        <SampleBadge />
      </div>
      <div className="pcard__pay">
        <span className="cap">Status bayar · {m.paid + m.late + m.contact} penyewa</span>
        <div className="sbar" role="img" aria-label={`${m.paid} lunas, ${m.late} telat, ${m.contact} perlu dihubungi`}>
          <i style={{ flex: m.paid }} className="sbar--paid" /><i style={{ flex: m.late }} className="sbar--late" />
          <i style={{ flex: m.contact }} className="sbar--contact" />
        </div>
        <div className="slg">
          <span><i className="sbar--paid" />Lunas <b>{m.paid}</b></span>
          <span><i className="sbar--late" />Telat <b>{m.late}</b></span>
          <span><i className="sbar--contact" />Hubungi <b>{m.contact}</b></span>
        </div>
      </div>
      </>}
    </Link>
  );
}

function EmptyPropertyCard({ property: p }: { property: PropertyCardData }) {
  return (
    <article className="ap-card pcard" aria-label={p.name}>
      <PropertyCardTop property={p} />
      <EmptyState
        size="sm"
        className="pcard__empty"
        icon={<DoorIcon />}
        title="Belum ada kamar"
        text="Tambah kamar untuk mulai memantau okupansi."
        action={(
          <ButtonLink href={`${routes.newRooms}?property=${p.id}`} variant="dashed" size="sm">
            <PlusIcon width={16} height={16} aria-hidden="true" />Tambah kamar
          </ButtonLink>
        )}
      />
    </article>
  );
}


// ---------- Action & repair lists ----------
export function ActionLists({ view }: { view: DashboardView }) {
  return (
    <div className="split">
      <Card as="section" aria-labelledby="act-title" className="list-card">
        <div className="block__head">
          <div><h2 id="act-title" className="h2">Perlu tindakan</h2><span className="cap">Tagihan telat &amp; perlu dihubungi</span></div>
          <SampleBadge />
        </div>
        {view.actions.length === 0 ? <EmptyState size="sm" tone="success" icon={<BadgeCheckIcon />} title="Semua beres"
          text="Tidak ada tagihan telat yang perlu ditindak." /> : view.actions.map((a) => (
          <div key={a.name} className="ar">
            <Avatar name={a.name} />
            <div className="ar__main"><b>{a.name}</b><div className="cap">{a.where}</div></div>
            <div className="ar__meta">
              {a.status.kind === 'late' && <Tag tone="danger">Telat {a.status.days} hari</Tag>}
              {a.status.kind === 'unpaid' && <Chip><StatusDot status="due" />Belum bayar</Chip>}
              {a.status.kind === 'due' && <Chip><StatusDot status="due" />Jatuh tempo {dayLabel(a.status.day)}</Chip>}
              <span className="cap">{formatRupiah(a.amount)}</span>
            </div>
            <Button size="sm" variant={a.status.kind === 'late' ? 'primary' : 'soft'} disabled title="Fitur pembayaran segera hadir">
              {a.status.kind === 'late' ? 'Catat bayar' : 'Hubungi'}
            </Button>
          </div>
        ))}
      </Card>

      <Card as="section" aria-labelledby="fix-title" className="list-card">
        <div className="block__head">
          <div><h2 id="fix-title" className="h2">Perbaikan mendesak</h2><span className="cap">Kerusakan yang butuh perhatian</span></div>
          <SampleBadge />
        </div>
        {view.repairs.length === 0 ? <EmptyState size="sm" tone="success" icon={<ShieldCheckIcon />} title="Semua aman"
          text="Tidak ada laporan kerusakan yang menunggu." /> : view.repairs.map((r) => (
          <div key={r.title} className="ar">
            <span className={cn('fc-ico', r.urgent ? 'fc-ico--hot' : 'fc-ico--cool')} aria-hidden="true"><WrenchIcon /></span>
            <div className="ar__main">
              <b>{r.title}</b>
              <div className="cap">{r.where} · {r.detail}</div>
              {r.progress !== undefined && <Meter thin percent={r.progress} label={`Progres ${r.progress}%`} />}
            </div>
            {r.progress !== undefined
              ? <Tag tone="danger">Mendesak</Tag>
              : <Button size="sm" disabled title="Fitur perbaikan segera hadir">Tugaskan</Button>}
          </div>
        ))}
      </Card>
    </div>
  );
}

const GHOST_BARS = [40, 55, 35, 65, 50, 75];

export function DockContent({ view }: { view: DashboardView }) {
  const months = sample(sampleMonthlyCollected).map((value, i) => ({ value, label: monthLabel(5 - i).split(' ')[0] }));
  const unpaid = view.money.arrearsTenants;
  return (
    <>
      <div className="ap-tile dock__occ">
        <span className="cap">Okupansi {view.single ? view.single.property.name : 'semua properti'}</span>
        <span className="big big--xl">{view.occupancy.percent}%</span>
        <span className="cap">{view.occupancy.vacant} kamar kosong dari {view.occupancy.total}</span>
      </div>

      <div className="dock__group">
        <div className="block__head"><b className="dock__sub">Terkumpul per bulan</b><SampleBadge /></div>
        {!months.length && (
          <div className="bars bars--ghost" aria-hidden="true">
            {GHOST_BARS.map((h, i) => <div key={i}><i style={{ height: `${h}%` }} /><span className="cap">{monthLabel(5 - i).split(' ')[0]}</span></div>)}
          </div>
        )}
        {months.length > 0 && <div className="bars" role="img" aria-label={`Persen terkumpul 6 bulan terakhir: ${months.map((m) => `${m.label} ${m.value}%`).join(', ')}`}>
          {months.map((m, i) => (
            <div key={m.label}>
              <i className={i === months.length - 1 ? 'ap-hatch' : i === months.length - 4 ? 'ap-hatch--light' : 'ap-tile'}
                style={{ height: `${m.value}%` }}>{m.value}</i>
              <span className={cn('cap', i === months.length - 1 && 'bars__now')}>{m.label}</span>
            </div>
          ))}
        </div>}
        <span className="cap">{months.length ? `${unpaid} penyewa lagi untuk capai 100%` : 'Grafik terisi setelah ada pembayaran tercatat.'}</span>
      </div>

      <div className="dock__group">
        <div className="block__head">
          <b className="dock__sub">Jatuh tempo 7 hari</b>
          <span className="dock__tags"><SampleBadge />{view.dueSoon.length > 0 && <Tag>{view.dueSoon.length}</Tag>}</span>
        </div>
        <div className="dock__list">
          {view.dueSoon.length === 0 && <EmptyState size="sm" tone="success" icon={<CalendarIcon />} title="Minggu ini aman"
            text="Tidak ada tagihan yang jatuh tempo 7 hari ke depan." />}
          {view.dueSoon.map((d) => (
            <div key={d.name} className="li">
              <Avatar name={d.name} />
              <div className="ar__main"><b>{d.name}</b><div className="cap">{d.where} · {dayLabel(d.day)}</div></div>
              <Button size="sm" variant="soft" disabled title="Pengingat segera hadir">Ingatkan</Button>
            </div>
          ))}
        </div>
      </div>
      <Button variant="dark" disabled title="Pengingat WhatsApp segera hadir">Kirim pengingat WA ke semua</Button>
    </>
  );
}
