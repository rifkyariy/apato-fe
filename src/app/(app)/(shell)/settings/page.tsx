import { PropertyTabs } from '@/components/layout/property-tabs';
import { Button, CheckCircle2Icon, PageHead } from '@/components/ui';
import { MAX_PROPERTIES_PER_ACCOUNT } from '@/domain/property';
import { routes } from '@/lib/routes';
import { requireVerifiedUser } from '@/features/auth/guards';
import { requireProperties } from '@/features/properties/guards';
import {
  BillingSection, NotifSection, PlanSection, ProfileSection, PropertySection, SETTINGS_TABS, SettingsNav, type SettingsTab,
} from '@/features/settings/components/settings-sections';
import { WaPreviewDock } from '@/features/settings/components/wa-preview-dock';

export const metadata = { title: 'Pengaturan · Apato' };

export default async function SettingsPage({ searchParams }: PageProps<'/settings'>) {
  const [account, items, { tab: rawTab, property }] = await Promise.all([requireVerifiedUser(), requireProperties(), searchParams]);
  const tab: SettingsTab = SETTINGS_TABS.find((t) => t.value === rawTab)?.value ?? 'profile';
  const activeProperty = items.find((i) => i.property.id === property) ?? items[0];

  return (
    <>
      <div className="dash">
        {tab === 'property' && (
          <PropertyTabs properties={items.map((i) => i.property)} activeId={activeProperty.property.id}
            basePath={`${routes.settings}?tab=property`} canAdd={items.length < MAX_PROPERTIES_PER_ACCOUNT} />
        )}
        <PageHead tag={`Akun · ${account.name}`} title="Pengaturan"
          actions={tab === 'property' && <Button type="submit" form="property-form"><CheckCircle2Icon />Simpan perubahan</Button>} />
        <div className="setwrap">
          <SettingsNav active={tab} />
          <div className="setwrap__body">
            {tab === 'profile' && <ProfileSection account={account} />}
            {tab === 'property' && <PropertySection items={items} activeId={typeof property === 'string' ? property : undefined} />}
            {tab === 'billing' && <BillingSection userId={account.id} ownerName={account.name} />}
            {tab === 'notif' && <NotifSection />}
            {tab === 'plan' && <PlanSection account={account} propertyCount={items.length} />}
          </div>
        </div>
      </div>
      {tab === 'notif' && <WaPreviewDock propertyName={items[0].property.name} />}
    </>
  );
}
