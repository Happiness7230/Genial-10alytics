import type { SVGProps } from 'react';

export type IllustrationKind = 'first-use' | 'no-results' | 'no-permission' | 'error' | 'offline';

export function EmptyIllustration({
  kind,
  className = 'h-24 w-24',
  ...props
}: { kind: IllustrationKind } & SVGProps<SVGSVGElement>) {
  const shared = {
    viewBox: '0 0 96 96',
    fill: 'none',
    'aria-hidden': true as const,
    className,
    ...props,
  };

  switch (kind) {
    case 'first-use':
      return (
        <svg {...shared}>
          <rect x="16" y="22" width="64" height="52" rx="10" fill="var(--surface-2)" stroke="var(--border-strong)" strokeWidth="1.5" />
          <rect x="26" y="34" width="44" height="10" rx="4" fill="var(--brand-subtle)" stroke="var(--brand-border)" strokeWidth="1.5" />
          <path d="M28 54h28M28 62h18" stroke="var(--text-3)" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="66" cy="58" r="8" fill="var(--brand-500)" fillOpacity="0.18" stroke="var(--brand-500)" strokeWidth="1.5" />
          <path d="M66 55v6M63 58h6" stroke="var(--brand-text)" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'no-results':
      return (
        <svg {...shared}>
          <circle cx="43" cy="43" r="21" fill="var(--surface-2)" stroke="var(--border-strong)" strokeWidth="1.5" />
          <circle cx="43" cy="43" r="11" fill="var(--brand-subtle)" stroke="var(--brand-border)" strokeWidth="1.5" />
          <path d="M58 58l14 14" stroke="var(--text-2)" strokeWidth="2" strokeLinecap="round" />
          <path d="M39 39l8 8M47 39l-8 8" stroke="var(--brand-text)" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'no-permission':
      return (
        <svg {...shared}>
          <rect x="24" y="40" width="48" height="36" rx="8" fill="var(--surface-2)" stroke="var(--border-strong)" strokeWidth="1.5" />
          <path d="M35 40v-9a13 13 0 0 1 26 0v9" stroke="var(--text-2)" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="48" cy="57" r="6" fill="var(--brand-subtle)" stroke="var(--brand-500)" strokeWidth="1.5" />
          <path d="M48 63v4" stroke="var(--brand-text)" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'error':
      return (
        <svg {...shared}>
          <path d="M48 18L78 70H18L48 18Z" fill="var(--surface-2)" stroke="var(--border-strong)" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M48 39v14" stroke="var(--danger-text)" strokeWidth="2" strokeLinecap="round" />
          <circle cx="48" cy="61" r="2" fill="var(--danger-text)" />
        </svg>
      );
    case 'offline':
      return (
        <svg {...shared}>
          <path d="M20 42a40 40 0 0 1 56 0" stroke="var(--border-strong)" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M30 53a26 26 0 0 1 36 0" stroke="var(--text-3)" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="48" cy="67" r="4" fill="var(--brand-subtle)" stroke="var(--brand-500)" strokeWidth="1.5" />
          <path d="M24 24l48 48" stroke="var(--brand-text)" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
  }
}
