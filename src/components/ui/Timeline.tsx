import { format, formatDistanceToNow, isValid, parseISO } from 'date-fns';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface TimelineItem {
  id: string;
  title: ReactNode;
  description?: ReactNode | undefined;
  timestamp: string;
  dateGroup?: string | undefined;
  actor?:
    | {
        name: string;
        initials?: string | undefined;
      }
    | undefined;
  icon?: ReactNode | undefined;
  tone?: 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | undefined;
}

const DOT_TONES = {
  neutral: 'border-border-strong bg-surface-2 text-text-2',
  brand: 'border-brand-border bg-brand-subtle text-brand-text',
  success: 'border-success-border bg-success-subtle text-success-text',
  warning: 'border-warning-border bg-warning-subtle text-warning-text',
  danger: 'border-danger-border bg-danger-subtle text-danger-text',
} as const;

export function Timeline({
  items,
  className,
}: {
  items: readonly TimelineItem[];
  className?: string | undefined;
}) {
  const groups = new Map<string, TimelineItem[]>();
  for (const item of items) {
    const parsed = parseISO(item.timestamp);
    const groupKey =
      item.dateGroup ?? (isValid(parsed) ? format(parsed, 'MMM d, yyyy') : 'Recent');
    const bucket = groups.get(groupKey) ?? [];
    bucket.push(item);
    groups.set(groupKey, bucket);
  }

  return (
    <div className={cn('space-y-6', className)}>
      {Array.from(groups.entries()).map(([groupLabel, groupItems]) => (
        <section key={groupLabel} className="space-y-3">
          <h3 className="text-caption font-semibold uppercase tracking-wider text-text-3">
            {groupLabel}
          </h3>

          <ol className="relative space-y-4 border-s border-border ps-5">
            {groupItems.map((item) => {
              const parsed = parseISO(item.timestamp);
              const valid = isValid(parsed);
              const relative = valid ? formatDistanceToNow(parsed, { addSuffix: true }) : item.timestamp;
              const absolute = valid ? format(parsed, 'PPpp') : item.timestamp;

              return (
                <li key={item.id} className="relative">
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute -start-[29px] top-0.5 inline-flex h-4 w-4 items-center justify-center rounded-full border text-[10px] font-semibold',
                      DOT_TONES[item.tone ?? 'neutral'],
                    )}
                  >
                    {item.icon ?? (
                      <span className="h-1.5 w-1.5 rounded-full bg-current" />
                    )}
                  </span>

                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="min-w-0 flex-1 text-sm text-text">
                      {item.actor ? (
                        <span className="me-1.5 font-medium text-text">{item.actor.name}</span>
                      ) : null}
                      <span>{item.title}</span>
                    </div>
                    <time
                      dateTime={item.timestamp}
                      title={absolute}
                      className="shrink-0 font-mono text-caption tabular-nums text-text-3"
                    >
                      {relative}
                    </time>
                  </div>

                  {item.description ? (
                    <p className="mt-1 text-xs text-text-2">{item.description}</p>
                  ) : null}
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}
