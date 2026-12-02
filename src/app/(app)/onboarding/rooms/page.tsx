import { redirect } from 'next/navigation';

import { requireVerifiedUser } from '@/features/auth/guards';
import { OnboardingLayout } from '@/features/onboarding/components/onboarding-layout';
import { RoomTypesForm } from '@/features/onboarding/components/room-types-form';
import { getPropertiesWithDashboards } from '@/infrastructure/container';
import { routes } from '@/lib/routes';

export const instant = false;
export const metadata = { title: 'Tambah kamar · Apato' };

export default async function OnboardingRoomsPage({ searchParams }: PageProps<'/onboarding/rooms'>) {
  const [{ property: propertyId }, account, items] = await Promise.all([
    searchParams,
    requireVerifiedUser(),
    getPropertiesWithDashboards(),
  ]);

  const target = items.find((i) => i.property.id === propertyId);
  if (!target) {
    redirect(items.length ? routes.dashboard : routes.newProperty);
  }

  return (
    <OnboardingLayout
      step={4}
      wide
      title="Tambah kamar"
      subtitle={<>Kelompokkan kamar di <strong>{target.property.name}</strong> berdasarkan tipe. Kamar dengan harga sama dapat ditulis dalam satu kartu.</>}
      back={{ href: `${routes.dashboard}?property=${target.property.id}` }}
    >
      <RoomTypesForm propertyId={target.property.id} propertyName={target.property.name} plan={account.plan} />
    </OnboardingLayout>
  );
}
