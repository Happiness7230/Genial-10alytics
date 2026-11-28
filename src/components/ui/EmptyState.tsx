import type { ReactNode } from 'react';
import { EmptyIllustration, type IllustrationKind } from '@/components/shared/Illustrations';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';

export interface EmptyStateProps {
  variant?: IllustrationKind | undefined;
  title: string;
  description: string;
  primaryAction?:
    | {
        label: string;
        onClick: () => void;
      }
    | undefined;
  secondaryAction?:
    | {
        label: string;
        onClick: () => void;
      }
    | undefined;
  icon?: ReactNode | undefined;
  className?: string | undefined;
}

export function EmptyState({
  variant = 'first-use',
  title,
  description,
  primaryAction,
  secondaryAction,
  icon,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'surface-noise flex flex-col items-center justify-center rounded-xl border border-dashed border-border px-6 py-12 text-center',
        className,
      )}
    >
      <div className="mx-auto flex max-w-[420px] flex-col items-center">
        {icon ? (
          <div className="mb-4 text-text-3">{icon}</div>
        ) : (
          <EmptyIllustration kind={variant} className="mb-4 h-24 w-24" />
        )}

        <h3 className="text-lg font-semibold tracking-tight text-text">{title}</h3>
        <p className="mt-1.5 text-sm text-text-2">{description}</p>

        {primaryAction || secondaryAction ? (
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            {primaryAction ? (
              <Button variant="primary" size="md" onClick={primaryAction.onClick}>
                {primaryAction.label}
              </Button>
            ) : null}
            {secondaryAction ? (
              <Button variant="secondary" size="md" onClick={secondaryAction.onClick}>
                {secondaryAction.label}
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
