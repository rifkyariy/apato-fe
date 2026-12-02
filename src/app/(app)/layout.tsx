import { requireVerifiedUser } from '@/features/auth/guards';

// Reads the session cookie: blocks the first entry; pages stream behind their loading.tsx skeletons.
export const instant = false;

export default async function AppLayout({ children }: LayoutProps<'/'>) {
  await requireVerifiedUser();
  return children;
}
