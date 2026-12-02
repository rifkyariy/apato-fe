import { requireVerifiedUser } from '@/features/auth/guards';
import { requireProperties } from '@/features/properties/guards';
import { TeamView } from '@/features/team/components/team-view';

export const metadata = { title: 'Tim · Apato' };

export default async function TeamPage() {
  const [user, items] = await Promise.all([requireVerifiedUser(), requireProperties()]);
  return <TeamView user={{ name: user.name, email: user.email }} properties={items.map((i) => i.property.name)} />;
}
