'use client';

import { useEffect } from 'react';

import { Button, PrinterIcon } from '@/components/ui';

/** "Unduh PDF" = the browser's print-to-PDF; `auto` opens the dialog on load (links with ?print=1). */
export function PrintButton({ auto }: { auto?: boolean }) {
  useEffect(() => {
    if (auto) window.print();
  }, [auto]);
  return <Button onClick={() => window.print()}><PrinterIcon />Unduh PDF</Button>;
}
