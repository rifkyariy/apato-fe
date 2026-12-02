import { cn } from './cn';

/** Bank / wallet logo in a white chip (design `.lgc`). `logo` = file name in /public/logos. */
export function BrandLogo({ logo, name, size = 'md', className }: { logo: string; name: string; size?: 'sm' | 'md'; className?: string }) {
  return (
    <span className={cn('ap-brand', size === 'sm' && 'ap-brand--sm', className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- small static SVG */}
      <img src={`/logos/${logo}.svg`} alt={name} />
    </span>
  );
}
