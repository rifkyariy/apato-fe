import type { NextConfig } from 'next';

/**
 * Header keamanan untuk semua halaman.
 * ponytail: belum ada Content-Security-Policy penuh (butuh nonce per request untuk script Next.js);
 * `frame-ancestors` saja sudah menutup clickjacking. Tambah CSP lengkap sebelum production.
 */
const securityHeaders = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  // Token reset/verifikasi ada di URL: jangan bocorkan path+query ke situs lain lewat Referer.
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      // Halaman bertoken: jangan disimpan di cache browser/proxy.
      { source: '/(reset-password|verify-email)', headers: [{ key: 'Cache-Control', value: 'no-store' }] },
    ];
  },
};

export default nextConfig;
