import * as RadixProgress from '@radix-ui/react-progress';
import { cn } from '@/lib/cn';

export interface ProgressProps {
  value?: number | undefined;
  max?: number | undefined;
  indeterminate?: boolean | undefined;
  striped?: boolean | undefined;
  tone?: 'brand' | 'success' | 'warning' | 'danger' | undefined;
  size?: 'sm' | 'md' | 'lg' | undefined;
  label?: string | undefined;
  showValue?: boolean | undefined;
  className?: string | undefined;
}

const TRACK_SIZES = {
  sm: 'h-1',
  md: 'h-2',
  lg: 'h-3',
} as const;

const FILL_TONES = {
  brand: 'bg-brand',
  success: 'bg-success-solid',
  warning: 'bg-warning-solid',
  danger: 'bg-danger-solid',
} as const;

export function Progress({
  value = 0,
  max = 100,
  indeterminate = false,
  striped = false,
  tone = 'brand',
  size = 'md',
  label,
  showValue = false,
  className,
}: ProgressProps) {
  const clamped = Math.min(max, Math.max(0, value));
  const pct = max > 0 ? Math.round((clamped / max) * 100) : 0;

  return (
    <div className={cn('w-full space-y-1.5', className)}>
      {label || showValue ? (
        <div className="flex items-center justify-between gap-2 text-xs">
          {label ? <span className="font-medium text-text-2">{label}</span> : <span />}
          {showValue && !indeterminate ? (
            <span className="font-mono tabular-nums text-text-3">{pct}%</span>
          ) : null}
        </div>
      ) : null}

      <RadixProgress.Root
        value={indeterminate ? null : clamped}
        max={max}
        aria-label={label ?? 'Progress'}
        className={cn(
          'relative w-full overflow-hidden rounded-full bg-surface-3',
          TRACK_SIZES[size],
        )}
      >
        <RadixProgress.Indicator
          className={cn(
            'h-full rounded-full transition-[transform,width] duration-base ease-out',
            FILL_TONES[tone],
            indeterminate && 'w-2/5 animate-pulse motion-reduce:animate-none',
            striped &&
              'bg-[length:16px_16px] bg-[linear-gradient(45deg,rgba(255,255,255,0.18)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.18)_50%,rgba(255,255,255,0.18)_75%,transparent_75%,transparent)]',
          )}
          style={indeterminate ? undefined : { width: `${pct}%` }}
        />
      </RadixProgress.Root>
    </div>
  );
}
