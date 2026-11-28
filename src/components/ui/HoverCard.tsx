import * as RadixHoverCard from '@radix-ui/react-hover-card';
import type { ReactNode } from 'react';
import { useIsCoarsePointer } from '@/hooks/useMediaQuery';
import { cn } from '@/lib/cn';

export interface HoverCardProps {
  trigger: ReactNode;
  children: ReactNode;
  openDelay?: number | undefined;
  closeDelay?: number | undefined;
  align?: 'start' | 'center' | 'end' | undefined;
  side?: 'top' | 'right' | 'bottom' | 'left' | undefined;
  className?: string | undefined;
}

export function HoverCard({
  trigger,
  children,
  openDelay = 700,
  closeDelay = 150,
  align = 'start',
  side = 'bottom',
  className,
}: HoverCardProps) {
  const isCoarse = useIsCoarsePointer();

  if (isCoarse) {
    return <>{trigger}</>;
  }

  return (
    <RadixHoverCard.Root openDelay={openDelay} closeDelay={closeDelay}>
      <RadixHoverCard.Trigger asChild>{trigger}</RadixHoverCard.Trigger>
      <RadixHoverCard.Portal>
        <RadixHoverCard.Content
          align={align}
          side={side}
          sideOffset={8}
          className={cn(
            'z-50 w-72 rounded-xl border border-border bg-surface p-4 shadow-e4 focus:outline-none',
            className,
          )}
        >
          {children}
        </RadixHoverCard.Content>
      </RadixHoverCard.Portal>
    </RadixHoverCard.Root>
  );
}
