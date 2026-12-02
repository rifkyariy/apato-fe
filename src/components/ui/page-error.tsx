'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { startTransition, useEffect, useState } from 'react';

import { buttonClass } from './button';
import { AlertTriangleIcon, ClockIcon } from './icons';

/** Error boundary screen inside the content area: plain-language message, retry, and a way out. */
export function PageError({ error, reset, homeHref = '/dashboard' }: { error: Error & { digest?: string }; reset: () => void; homeHref?: string }) {
  const router = useRouter();
  // The API's rate limit ("Terlalu banyak percobaan…") clears by itself: retry automatically.
  const busy = /terlalu banyak|too many/i.test(error.message);
  const [wait, setWait] = useState(busy ? 5 : 0);

  const retry = () => startTransition(() => { router.refresh(); reset(); });

  useEffect(() => {
    if (!busy) return;
    if (wait === 0) { retry(); return; }
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- countdown only
  }, [wait, busy]);

  return (
    <div className="dash">
      <section className="ap-card page-error" role="alert">
        <span className="page-error__ico" aria-hidden="true">{busy ? <ClockIcon /> : <AlertTriangleIcon />}</span>
        <h1 className="h2">{busy ? 'Server sedang sibuk' : 'Halaman ini belum bisa dimuat'}</h1>
        <p className="cap">
          {busy
            ? `Terlalu banyak permintaan dalam waktu singkat. Mencoba lagi otomatis dalam ${wait} detik…`
            : 'Ada gangguan saat mengambil data. Datamu aman. Coba muat ulang; kalau masih gagal, coba beberapa menit lagi.'}
        </p>
        <div className="row">
          <button type="button" className={buttonClass({})} onClick={retry}>Coba lagi</button>
          <Link href={homeHref} className={buttonClass({ variant: 'ghost' })}>Ke Ringkasan</Link>
        </div>
        {error.digest && <span className="cap page-error__code">Kode: {error.digest}</span>}
      </section>
    </div>
  );
}
