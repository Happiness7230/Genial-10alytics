import { AlertTriangle, CheckCircle2, Info, Sparkles, X } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';

export type BannerTone = 'info' | 'warning' | 'danger' | 'success' | 'brand';

const BANNER_STYLES: Record<BannerTone, string> = {
  info: 'border-info-border bg-info-subtle text-text',
  warning: 'border-warning-border bg-warning-subtle text-text',
  danger: 'border-danger-border bg-danger-subtle text-text',
  success: 'border-success-border bg-success-subtle text-text',
  brand: 'border-brand-border bg-brand-subtle text-text',
};

const BANNER_ICON_STYLES: Record<BannerTone, string> = {
  info: 'text-info-text',
  warning: 'text-warning-text',
  danger: 'text-danger-text',
  success: 'text-success-text',
  brand: 'text-brand-text',
};

const BANNER_ICONS = {
  info: Info,
  warning: AlertTriangle,
  danger: AlertTriangle,
  success: CheckCircle2,
  brand: Sparkles,
} as const;

const DISMISS_STORAGE_PREFIX = 'genial.ui.banner.';

export interface BannerProps {
  id?: string | undefined;
  tone?: BannerTone | undefined;
  message: ReactNode;
  action?:
    | {
        label: string;
        onClick: () => void;
      }
    | undefined;
  dismissible?: boolean | undefined;
  persistDismissal?: boolean | undefined;
  sticky?: boolean | undefined;
  icon?: ReactNode | undefined;
  onDismiss?: (() => void) | undefined;
  className?: string | undefined;
}

export function Banner({
  id,
  tone = 'info',
  message,
  action,
  dismissible = true,
  persistDismissal = false,
  sticky = true,
  icon,
  onDismiss,
  className,
}: BannerProps) {
  const storageKey = id ? `${DISMISS_STORAGE_PREFIX}${id}` : null;
  const [dismissed, setDismissed] = useState<boolean>(() => {
    if (!persistDismissal || !storageKey || typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem(storageKey) === '1';
    } catch {
      return false;
    }
  });

  if (dismissed) return null;

  const Icon = BANNER_ICONS[tone];

  return (
    <div
      role={tone === 'danger' || tone === 'warning' ? 'alert' : 'status'}
      className={cn(
        'z-30 flex w-full items-center justify-between gap-3 border-b px-4 py-2 text-xs sm:px-6',
        sticky && 'sticky top-0',
        BANNER_STYLES[tone],
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <span aria-hidden="true" className={cn('shrink-0', BANNER_ICON_STYLES[tone])}>
          {icon ?? <Icon className="h-4 w-4" strokeWidth={1.75} />}
        </span>
        <p className="min-w-0 truncate font-medium text-text">{message}</p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {action ? (
          <Button variant="secondary" size="sm" onClick={action.onClick} className="h-7 px-2.5 text-xs">
            {action.label}
          </Button>
        ) : null}

        {dismissible ? (
          <button
            type="button"
            aria-label="Dismiss banner"
            onClick={() => {
              setDismissed(true);
              if (persistDismissal && storageKey && typeof window !== 'undefined') {
                try {
                  window.localStorage.setItem(storageKey, '1');
                } catch {
                  // ignore storage errors
                }
              }
              onDismiss?.();
            }}
            className="inline-flex h-6 w-6 items-center justify-center rounded-sm text-text-3 hover:bg-overlay-hover hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
