import Link from 'next/link';

import { Card, CheckIcon, ChevronLeftIcon, Meter, PageHead, SampleAction, Tag } from '@/components/ui';
import type { Plan } from '@/domain/auth';
import { PLAN_FEATURES, PLANS } from '@/domain/plan';
import { formatRupiah } from '@/lib/format';
import { routes } from '@/lib/routes';

import './settings.css';

export function UpgradePlans({ plan }: { plan: Plan }) {
  const current = PLANS.find((p) => p.name.toLowerCase() === plan.name.toLowerCase()) ?? PLANS[0];
  // Suggest the smallest plan that leaves room to grow (at least 20% free), else the next one up.
  const suggested = PLANS.find((p) => p.roomLimit > current.roomLimit && plan.rooms_used <= p.roomLimit * 0.8) ?? PLANS.at(-1)!;
  const pct = plan.room_limit ? Math.round((plan.rooms_used / plan.room_limit) * 100) : 0;

  return (
    <div className="dash">
      <PageHead title="Upgrade paket"
        tag={<Link href={`${routes.settings}?tab=plan`} className="upg__back"><ChevronLeftIcon width={14} height={14} />Pengaturan</Link>}
        lead="Pilih paket sesuai jumlah kamar. Semua fitur sama di setiap paket; yang beda hanya batas kamar." />

      <Card className="upg__now">
        <div className="stack">
          <span className="cap">Paket kamu sekarang</span>
          <b className="upg__nowname">{current.name}{plan.is_trial && <span className="cap"> · masa coba gratis</span>}</b>
        </div>
        <div className="stack upg__nowuse">
          <div className="row row--between"><span>Kamar terpakai</span><b>{plan.rooms_used} / {plan.room_limit}</b></div>
          <Meter percent={pct} label={`${pct}% kamar terpakai`} tone={pct >= 100 ? 'danger' : undefined} />
          <span className="cap">{pct >= 100 ? 'Kuota penuh. Upgrade agar bisa menambah kamar baru.' : `Sisa ${plan.room_limit - plan.rooms_used} kamar.`}</span>
        </div>
      </Card>

      <div className="upg__grid">
        {PLANS.map((p) => {
          const isCurrent = p.key === current.key;
          const isSuggested = p.key === suggested.key && !isCurrent;
          const tooSmall = p.roomLimit < plan.rooms_used;
          return (
            <section key={p.key} className={`ap-card upg__plan${isSuggested ? ' upg__plan--pick' : ''}`} aria-label={`Paket ${p.name}`}>
              <div className="row row--between">
                <h2 className="h2">{p.name}</h2>
                {isCurrent ? <Tag>Paket kamu</Tag> : isSuggested ? <Tag tone="accent">Disarankan</Tag> : null}
              </div>
              <span className="cap">{p.pitch}</span>
              <div className="upg__price">{formatRupiah(p.monthlyPrice)}<small> / bulan</small></div>
              <div className="upg__limit"><b>{p.roomLimit}</b> kamar</div>
              <ul className="upg__feat">
                {PLAN_FEATURES.map((f) => <li key={f}><CheckIcon width={16} height={16} />{f}</li>)}
              </ul>
              {isCurrent
                ? <span className="ap-btn ap-btn--soft upg__cta" aria-disabled="true">Paket aktif</span>
                : tooSmall
                  ? <span className="cap upg__cta">Kamar kamu ({plan.rooms_used}) melebihi batas paket ini.</span>
                  : <SampleAction variant={isSuggested ? 'primary' : 'soft'} block>{p.roomLimit > current.roomLimit ? `Upgrade ke ${p.name}` : `Pindah ke ${p.name}`}</SampleAction>}
            </section>
          );
        })}
      </div>

      <Card className="stack">
        <h2 className="h2">Yang perlu kamu tahu</h2>
        <ul className="upg__faq">
          <li><b>Kamar tidak pernah dihapus.</b> Kalau masa coba atau langganan habis, data tetap ada dan bisa dibaca serta diekspor.</li>
          <li><b>Batas dihitung dari semua properti.</b> Total kamar aktif di semua kos kamu dibandingkan dengan batas paket.</li>
          <li><b>Pembayaran lewat transfer bank, QRIS, atau e-wallet.</b> Pembayaran online sedang disiapkan.</li>
        </ul>
      </Card>
    </div>
  );
}
