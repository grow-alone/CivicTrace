import React from 'react';
import { cn } from '../utils/cn';

export interface CivicLogoProps {
  variant?: 'light' | 'dark';
  showWordmark?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  sm: { icon: 28, text: 'text-base' },
  md: { icon: 36, text: 'text-[21px]' },
  lg: { icon: 44, text: 'text-2xl' },
} as const;

export const CivicLogo: React.FC<CivicLogoProps> = ({
  variant = 'light',
  showWordmark = true,
  size = 'md',
  className,
}) => {
  const { icon, text } = SIZE_MAP[size];
  const isDark = variant === 'dark';

  const fg = isDark ? '#FFFFFF' : '#163156';
  const accent = isDark ? '#93C5FD' : '#2C5C99';
  const cutout = isDark ? '#0E2642' : '#FFFFFF';
  const clipId = isDark ? 'civictrace-pin-dark' : 'civictrace-pin-light';

  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <svg
        width={icon}
        height={icon}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <clipPath id={clipId}>
            <path d="M24 4.2C14.17 4.2 6.2 12.17 6.2 22C6.2 31.1 17.9 40.5 22.95 44.2C23.57 44.66 24.43 44.66 25.05 44.2C30.1 40.5 41.8 31.1 41.8 22C41.8 12.17 33.83 4.2 24 4.2Z" />
          </clipPath>
        </defs>

        {/* Outer solid pin silhouette */}
        <path
          d="M24 2C12.95 2 4 10.95 4 22C4 32.3 17.2 42.5 22.65 46.45C23.46 47.04 24.54 47.04 25.35 46.45C30.8 42.5 44 32.3 44 22C44 10.95 35.05 2 24 2Z"
          fill={fg}
        />

        {/* Everything inside clipped to mid-ring so white road reaches edge-to-edge flush with ZERO hairline */}
        <g clipPath={`url(#${clipId})`}>
          {/* Clean white sky upper area */}
          <rect x="4" y="4" width="40" height="30" fill={cutout} />

          {/* Left architectural stepped building + crisp windows */}
          <path d="M10.5 22.8H13.2V20.2H18.4V33H10.5V22.8Z" fill={fg} />
          <rect x="14.4" y="22.1" width="2.1" height="2.2" rx="0.3" fill={cutout} />
          <rect x="14.4" y="25.6" width="2.1" height="2.2" rx="0.3" fill={cutout} />

          {/* Center tall landmark tower (tiered crown + two-tone civic blue + twin windows) */}
          <path d="M24 9.6L25.4 12.6H22.6L24 9.6Z" fill={fg} />
          <rect x="21.4" y="12.6" width="5.2" height="2.2" rx="0.4" fill={fg} />
          <rect x="19.8" y="14.8" width="8.4" height="17.5" rx="0.7" fill={accent} />
          <rect x="21.5" y="17.2" width="1.8" height="2.5" rx="0.3" fill={cutout} />
          <rect x="24.7" y="17.2" width="1.8" height="2.5" rx="0.3" fill={cutout} />
          <rect x="21.5" y="21.3" width="1.8" height="2.5" rx="0.3" fill={cutout} />
          <rect x="24.7" y="21.3" width="1.8" height="2.5" rx="0.3" fill={cutout} />
          <rect x="21.5" y="25.4" width="1.8" height="2.5" rx="0.3" fill={cutout} />
          <rect x="24.7" y="25.4" width="1.8" height="2.5" rx="0.3" fill={cutout} />

          {/* Right architectural stepped building + crisp windows */}
          <path d="M29.6 19.6H34.8V22.2H37.5V31H29.6V19.6Z" fill={fg} />
          <rect x="31.3" y="21.5" width="2.1" height="2.2" rx="0.3" fill={cutout} />
          <rect x="31.3" y="25" width="2.1" height="2.2" rx="0.3" fill={cutout} />

          {/* Solid deep navy lower V-base */}
          <path
            d="M4 31.6C13.8 30.8 25.2 29.3 36.2 26.2C39.2 25.3 41.8 24.4 44 23.4V46H4V31.6Z"
            fill={fg}
          />

          {/* Bold white curved road ribbon extending edge-to-edge flush against the inner pin ring */}
          <path
            d="M4 36.8C15.2 35.1 27.4 31.8 37.8 26.4C40.4 25.1 42.4 23.8 44 22.6V26.4C41.8 28 38.8 29.8 35.2 31.6C25.6 36.4 14.8 39.2 4 40.6V36.8Z"
            fill={cutout}
          />
        </g>

        {/* Crisp outer pin ring drawn cleanly on top so road meets the inner edge flush with zero gap */}
        <path
          d="M24 3.9C14 3.9 5.9 12 5.9 22C5.9 31.4 18 40.9 23.1 44.6C23.64 45 24.36 45 24.9 44.6C30 40.9 42.1 31.4 42.1 22C42.1 12 34 3.9 24 3.9Z"
          stroke={fg}
          strokeWidth="3.6"
          fill="none"
        />
      </svg>

      {showWordmark && (
        <span
          className={cn(
            'font-bold tracking-[-0.025em] leading-none',
            text,
            isDark ? 'text-white' : 'text-[#163156]'
          )}
        >
          CivicTrace
        </span>
      )}
    </span>
  );
};
