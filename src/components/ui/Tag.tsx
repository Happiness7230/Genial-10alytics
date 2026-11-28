import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type TagTone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info';

const TONE_CLASSES: Record<TagTone, string> = {
  neutral: 'border-border bg-surface-2 text-text',
  brand: 'border-brand-border bg-brand-subtle text-brand-text',
  success: 'border-success-border bg-success-subtle text-success-text',
  warning: 'border-warning-border bg-warning-subtle text-warning-text',
  danger: 'border-danger-border bg-danger-subtle text-danger-text',
  info: 'border-info-border bg-info-subtle text-info-text',
};

export interface TagProps {
  children: ReactNode;
  tone?: TagTone | undefined;
  size?: 'sm' | 'md' | undefined;
  icon?: ReactNode | undefined;
  onRemove?: (() => void) | undefined;
  removeLabel?: string | undefined;
  onClick?: (() => void) | undefined;
  disabled?: boolean | undefined;
  className?: string | undefined;
}

export function Tag({
  children,
  tone = 'neutral',
  size = 'sm',
  icon,
  onRemove,
  removeLabel,
  onClick,
  disabled = false,
  className,
}: TagProps) {
  const heightClass = size === 'sm' ? 'h-6 px-2 text-xs' : 'h-7 px-2.5 text-sm';

  return (
    <span
      className={cn(
        'inline-flex max-w-full items-center gap-1.5 rounded-sm border font-medium transition-colors duration-instant',
        heightClass,
        TONE_CLASSES[tone],
        onRemove && 'pe-1',
        disabled && 'opacity-50',
        className,
      )}
    >
      {icon ? (
        <span aria-hidden="true" className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center">
          {icon}
        </span>
      ) : null}

      {onClick ? (
        <button
          type="button"
          disabled={disabled}
          onClick={onClick}
          className="truncate text-start hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]"
        >
          {children}
        </button>
      ) : (
        <span className="truncate">{children}</span>
      )}

      {onRemove ? (
        <button
          type="button"
          disabled={disabled}
          aria-label={removeLabel ?? (typeof children === 'string' ? `Remove ${children}` : 'Remove tag')}
          onClick={onRemove}
          className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-xs text-current opacity-70 transition-opacity hover:bg-overlay-hover hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)] disabled:pointer-events-none"
        >
          <X className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
        </button>
      ) : null}
    </span>
  );
}
