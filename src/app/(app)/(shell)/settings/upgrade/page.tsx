import { requireVerifiedUser } from '@/features/auth/guards';
import { UpgradePlans } from '@/features/settings/components/upgrade-plans';

export const metadata = { title: 'Upgrade paket · Apato' };

export default async function UpgradePage() {
  const account = await requireVerifiedUser();
  return <UpgradePlans plan={account.plan} />;
}
