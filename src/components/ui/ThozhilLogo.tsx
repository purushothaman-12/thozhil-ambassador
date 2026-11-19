import * as React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export interface ThozhilLogoProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'full' | 'mark' | 'monochrome' | 'white';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  href?: string;
  withSubtitle?: boolean;
}

export const ThozhilLogo = React.forwardRef<HTMLDivElement, ThozhilLogoProps>(
  (
    {
      className,
      variant = 'full',
      size = 'md',
      href,
      withSubtitle = true,
      ...props
    },
    ref
  ) => {
    const sizeConfig = {
      sm: { iconSize: 28, textClass: 'text-base', subTextClass: 'text-[9px] tracking-widest' },
      md: { iconSize: 38, textClass: 'text-xl', subTextClass: 'text-[10px] tracking-widest' },
      lg: { iconSize: 50, textClass: 'text-2xl', subTextClass: 'text-xs tracking-widest' },
      xl: { iconSize: 64, textClass: 'text-3xl', subTextClass: 'text-sm tracking-widest' },
    };

    const cfg = sizeConfig[size];

    const isWhite = variant === 'white';
    const isMono = variant === 'monochrome';

    const primaryColor = isWhite ? '#FFFFFF' : isMono ? '#0F172A' : '#1A9BD7';
    const secondaryColor = isWhite ? '#E2E8F0' : isMono ? '#334155' : '#0B3C5D';
    const accentColor = isWhite ? '#FDE047' : isMono ? '#64748B' : '#F5B700';

    const EmblemSvg = (
      <svg
        width={cfg.iconSize}
        height={cfg.iconSize}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 transition-transform duration-300 group-hover:scale-105"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`lensGrad-${size}-${variant}`} x1="15" y1="15" x2="75" y2="75" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={primaryColor} />
            <stop offset="100%" stopColor={secondaryColor} />
          </linearGradient>
          <linearGradient id={`goldGrad-${size}-${variant}`} x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FBD166" />
            <stop offset="100%" stopColor={accentColor} />
          </linearGradient>
          <radialGradient id={`glowGrad-${size}-${variant}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={primaryColor} stopOpacity="0.25" />
            <stop offset="100%" stopColor={secondaryColor} stopOpacity="0.02" />
          </radialGradient>
        </defs>

        {/* Lens Inner Glass Glow */}
        <circle cx="46" cy="46" r="32" fill={`url(#glowGrad-${size}-${variant})`} />

        {/* Magnifying Glass Outer Rim */}
        <circle
          cx="46"
          cy="46"
          r="32"
          stroke={`url(#lensGrad-${size}-${variant})`}
          strokeWidth="6"
          className="drop-shadow-sm"
        />

        {/* Inner Precision Rim */}
        <circle
          cx="46"
          cy="46"
          r="26"
          stroke={accentColor}
          strokeWidth="1.2"
          strokeDasharray="4 2"
          opacity="0.8"
        />

        {/* Diagonal Magnifying Glass Handle */}
        <path
          d="M68 68 L86 86"
          stroke={`url(#lensGrad-${size}-${variant})`}
          strokeWidth="9"
          strokeLinecap="round"
        />
        {/* Handle Gold Accent Ring */}
        <path
          d="M71 71 L75 75"
          stroke={`url(#goldGrad-${size}-${variant})`}
          strokeWidth="10"
          strokeLinecap="round"
        />

        {/* Glass Specular Glint Reflection */}
        <path
          d="M26 36 A 25 25 0 0 1 42 22"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.5"
        />

        {/* Executive Tie Emblem Centered in Lens */}
        {/* Tie Collar / Neckband */}
        <path
          d="M37 28 L55 28 L51 32 L41 32 Z"
          fill={accentColor}
        />
        {/* Tie Knot */}
        <polygon
          points="41,32 51,32 49,38 43,38"
          fill={secondaryColor}
        />
        {/* Tie Blade Body with sleek faceted bevel */}
        <polygon
          points="43,38 49,38 52,58 46,65 40,58"
          fill={primaryColor}
        />
        {/* Tie Left Shade Facet */}
        <polygon
          points="43,38 46,38 46,65 40,58"
          fill={secondaryColor}
          opacity="0.25"
        />
        {/* Tie Center Gold Accent Pin */}
        <circle cx="46" cy="46" r="2" fill={accentColor} />
      </svg>
    );

    const Wordmark = (
      <div className="flex flex-col select-none leading-none">
        <span
          className={cn(
            'font-display font-bold tracking-tight',
            cfg.textClass,
            isWhite ? 'text-white' : 'text-[#0B3C5D]'
          )}
        >
          THOZHIL
        </span>
        {withSubtitle && (
          <span
            className={cn(
              'font-semibold uppercase mt-0.5',
              cfg.subTextClass,
              isWhite ? 'text-sky-300' : 'text-[#1A9BD7]'
            )}
          >
            AMBASSADOR
          </span>
        )}
      </div>
    );

    const content = (
      <div
        ref={ref}
        className={cn(
          'group inline-flex items-center gap-3 transition-opacity hover:opacity-95',
          className
        )}
        {...props}
      >
        {EmblemSvg}
        {variant !== 'mark' && Wordmark}
      </div>
    );

    if (href) {
      return (
        <Link href={href} className="inline-flex focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1A9BD7] rounded-lg">
          {content}
        </Link>
      );
    }

    return content;
  }
);

ThozhilLogo.displayName = 'ThozhilLogo';
