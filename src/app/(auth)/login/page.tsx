import { LoginForm } from '@/features/auth/components/login-form';
import { parseNotice } from '@/features/auth/notices';

export const instant = false;
export const metadata = { title: 'Masuk · Apato' };

export default async function LoginPage({ searchParams }: PageProps<'/login'>) {
  const { notice } = await searchParams;
  return <LoginForm notice={parseNotice(notice)} />;
}
