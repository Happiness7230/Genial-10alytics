import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/lib/cn';
import { prefersReducedMotion } from '@/lib/motion';

export interface StatCardProps {
  label: string;
  value: number;
  formatValue?: (val: number) => string;
  delta?: {
    value: string;
    trend: 'up' | 'down' | 'neutral';
    positiveIsGood?: boolean;
    srContext?: string;
  } | undefined;
  sparkline?: readonly number[] | undefined;
  icon?: ReactNode | undefined;
  loading?: boolean | undefined;
  className?: string | undefined;
}

function buildSparklinePath(values: readonly number[], width: number, height: number): string {
  if (values.length < 2) return '';
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  return values
    .map((val, idx) => {
      const x = (idx / (values.length - 1)) * width;
      const y = height - ((val - min) / span) * (height - 4) - 2;
      return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

export function StatCard({
  label,
  value,
  formatValue = (v) => new Intl.NumberFormat('en-US').format(Math.round(v)),
  delta,
  sparkline,
  icon,
  loading = false,
  className,
}: StatCardProps) {
  const hasAnimatedRef = useRef(false);
  const [displayValue, setDisplayValue] = useState<number>(() =>
    prefersReducedMotion() ? value : 0,
  );

  useEffect(() => {
    if (loading) return;
    if (prefersReducedMotion() || hasAnimatedRef.current) {
      hasAnimatedRef.current = true;
      setDisplayValue(value);
      return;
    }

    hasAnimatedRef.current = true;
    const duration = 600;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      // ease-out cubic
      const eased = 1 - (1 - progress) ** 3;
      setDisplayValue(value * eased);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplayValue(value);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [loading, value]);

  if (loading) {
    return (
      <Card padding="md" className={className}>
        <div className="space-y-3">
          <Skeleton variant="text" className="w-24" />
          <Skeleton variant="rect" className="h-8 w-32" />
          <Skeleton variant="text" className="w-20" />
        </div>
      </Card>
    );
  }

  const positiveIsGood = delta?.positiveIsGood ?? true;
  const deltaTone =
    !delta || delta.trend === 'neutral'
      ? 'bg-surface-2 text-text-2 border-border-subtle'
      : (delta.trend === 'up') === positiveIsGood
        ? 'bg-success-subtle text-success-text border-success-border'
        : 'bg-danger-subtle text-danger-text border-danger-border';

  const TrendIcon =
    delta?.trend === 'up' ? ArrowUpRight : delta?.trend === 'down' ? ArrowDownRight : Minus;
  const srVerb =
    delta?.trend === 'up' ? 'increased by' : delta?.trend === 'down' ? 'decreased by' : 'changed by';

  return (
    <Card padding="md" className={className}>
      <div className="flex items-start justify-between gap-2">
        <span className="text-sm font-medium text-text-2">{label}</span>
        {icon ? (
          <span aria-hidden="true" className="text-text-3">
            {icon}
          </span>
        ) : null}
      </div>

      <div className="mt-2 flex items-end justify-between gap-3">
        <span className="font-sans text-2xl font-semibold tracking-tight tabular-nums text-text">
          {formatValue(displayValue)}
        </span>

        {sparkline && sparkline.length >= 2 ? (
          <svg
            width={72}
            height={28}
            viewBox="0 0 72 28"
            fill="none"
            aria-hidden="true"
            className="shrink-0 text-brand"
          >
            <path
              d={buildSparklinePath(sparkline, 72, 28)}
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ) : null}
      </div>

      {delta ? (
        <div className="mt-3">
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-caption font-medium tabular-nums',
              deltaTone,
            )}
          >
            <TrendIcon className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
            <span>{delta.value}</span>
            <span className="sr-only">
              {srVerb} {delta.value} {delta.srContext ?? ''}
            </span>
          </span>
        </div>
      ) : null}
    </Card>
  );
}

export function StatGrid({
  columns = 4,
  className,
  children,
}: {
  columns?: 1 | 2 | 4 | undefined;
  className?: string | undefined;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        'grid gap-4',
        columns === 1 && 'grid-cols-1',
        columns === 2 && 'grid-cols-1 sm:grid-cols-2',
        columns === 4 && 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-4',
        className,
      )}
    >
      {children}
    </div>
  );
}
