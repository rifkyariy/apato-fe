import Link from 'next/link';

export function Logo({ href = '/' }: { href?: string }) {
  return (
    <Link href={href} className="ap-logo" aria-label="Apato, ke beranda">
      {/* eslint-disable-next-line @next/next/no-img-element -- small static SVG */}
      <img src="/apato-logo.svg" alt="" width={44} height={35} />
      <span aria-hidden="true">apato</span>
    </Link>
  );
}
