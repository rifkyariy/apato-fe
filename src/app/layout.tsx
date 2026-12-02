import type { Metadata } from 'next';
import { Intel_One_Mono, Plus_Jakarta_Sans } from 'next/font/google';

import { ToastProvider } from '@/components/ui';

import '@/styles/tokens.css';
import '@/styles/components.css';
import './globals.css';

const sans = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-sans' });
const mono = Intel_One_Mono({ subsets: ['latin'], weight: ['500', '600'], variable: '--font-mono' });

export const metadata: Metadata = { title: 'Apato', icons: { icon: '/apato-logo.svg' } };

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="id" className={`${sans.variable} ${mono.variable}`}>
      <body>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
