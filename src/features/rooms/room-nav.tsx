import { NavTabs } from '@/components/ui';
import { routes } from '@/lib/routes';

export const roomNav = (propertyId: string, active: string) => (
  <NavTabs label="Tampilan kamar" active={`${active}?property=${propertyId}`} items={[
    { href: `${routes.rooms}?property=${propertyId}`, label: 'Denah' },
    { href: `${routes.roomCalendar}?property=${propertyId}`, label: 'Kalender' },
  ]} />
);
