import * as RadixSeparator from '@radix-ui/react-separator';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface SeparatorProps {
  orientation?: 'horizontal' | 'vertical' | undefined;
  decorative?: boolean | undefined;
  label?: ReactNode | undefined;
  className?: string | undefined;
}

export function Separator({
  orientation = 'horizontal',
  decorative = true,
  label,
  className,
}: SeparatorProps) {
  if (label && orientation === 'horizontal') {
    return (
      <div
        role={decorative ? undefined : 'separator'}
        aria-orientation={decorative ? undefined : 'horizontal'}
        className={cn('flex items-center gap-3', className)}
      >
        <RadixSeparator.Root
          decorative
          orientation="horizontal"
          className="h-px flex-1 bg-border"
        />
        <span className="shrink-0 text-xs font-medium text-text-3">{label}</span>
        <RadixSeparator.Root
          decorative
          orientation="horizontal"
          className="h-px flex-1 bg-border"
        />
      </div>
    );
  }

  return (
    <RadixSeparator.Root
      decorative={decorative}
      orientation={orientation}
      className={cn(
        'shrink-0 bg-border',
        orientation === 'horizontal' ? 'h-px w-full' : 'h-full w-px',
        className,
      )}
    />
  );
}
