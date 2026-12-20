import { cn } from '../../lib/utils';

interface SaathiLogoMarkProps {
  size?: number;
  className?: string;
}

/**
 * Custom original SVG mark representing Healthcare (cross/pulse),
 * AI intelligence (orbital ring & nodes), and Human companionship (aurora halo).
 */
export function SaathiLogoMark({ size = 40, className }: SaathiLogoMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('shrink-0', className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="saathiGrad" x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0B1224" />
          <stop offset="48%" stopColor="#059669" />
          <stop offset="100%" stopColor="#6366F1" />
        </linearGradient>
        <linearGradient id="saathiRing" x1="0" y1="32" x2="64" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#5EEAD4" />
          <stop offset="50%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#A5B4FC" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="29" fill="url(#saathiGrad)" />
      <circle
        cx="32"
        cy="32"
        r="22"
        stroke="url(#saathiRing)"
        strokeWidth="1.9"
        strokeDasharray="6 4"
        opacity="0.92"
      />
      <path
        d="M32 16v32M16 32h32"
        stroke="#FFFFFF"
        strokeWidth="6.5"
        strokeLinecap="round"
      />
      <circle cx="32" cy="32" r="5.5" fill="#D1FAE5" />
      <circle cx="32" cy="32" r="2.5" fill="#0B1224" />
      <circle cx="51" cy="20" r="2.8" fill="#5EEAD4" />
      <circle cx="13" cy="44" r="2.4" fill="#A5B4FC" />
    </svg>
  );
}

interface SaathiLogoProps {
  size?: number;
  showWordmark?: boolean;
  inverted?: boolean;
  subtitle?: boolean;
  className?: string;
}

export function SaathiLogo({
  size = 36,
  showWordmark = true,
  inverted = false,
  subtitle = false,
  className,
}: SaathiLogoProps) {
  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <SaathiLogoMark size={size} />
      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              'font-display font-extrabold tracking-tight text-lg',
              inverted ? 'text-white' : 'text-navy'
            )}
          >
            SAATHI{' '}
            <span className={inverted ? 'text-teal-300' : 'text-gradient'}>
              AI HUB
            </span>
          </span>
          {subtitle && (
            <span
              className={cn(
                'text-[10px] font-medium tracking-wide mt-0.5',
                inverted ? 'text-slate-300' : 'text-neutralgray'
              )}
            >
              AI Healthcare Companion
            </span>
          )}
        </span>
      )}
    </span>
  );
}
