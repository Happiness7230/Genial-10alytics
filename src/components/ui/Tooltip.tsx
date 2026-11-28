import * as RadixTooltip from '@radix-ui/react-tooltip';
import type { ReactNode } from 'react';
import { Kbd } from '@/components/ui/Kbd';
import { useIsCoarsePointer } from '@/hooks/useMediaQuery';
import { cn } from '@/lib/cn';

export function TooltipProvider({ children }: { children: ReactNode }) {
  return (
    <RadixTooltip.Provider delayDuration={400} skipDelayDuration={300}>
      {children}
    </RadixTooltip.Provider>
  );
}

export interface TooltipProps {
  content: ReactNode;
  shortcut?: string | undefined;
  side?: 'top' | 'right' | 'bottom' | 'left' | undefined;
  align?: 'start' | 'center' | 'end' | undefined;
  children: ReactNode;
  disabled?: boolean | undefined;
}

export function Tooltip({
  content,
  shortcut,
  side = 'top',
  align = 'center',
  children,
  disabled = false,
}: TooltipProps) {
  const isCoarse = useIsCoarsePointer();

  if (disabled || isCoarse || !content) {
    return <>{children}</>;
  }

  return (
    <RadixTooltip.Root>
      <RadixTooltip.Trigger asChild>{children}</RadixTooltip.Trigger>
      <RadixTooltip.Portal>
        <RadixTooltip.Content
          side={side}
          align={align}
          sideOffset={8}
          className={cn(
            'pointer-events-none z-50 flex max-w-xs select-none items-center gap-2 rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-text shadow-e4',
          )}
        >
          <span>{content}</span>
          {shortcut ? <Kbd className="h-4 min-w-[16px] px-1 text-[10px]">{shortcut}</Kbd> : null}
        </RadixTooltip.Content>
      </RadixTooltip.Portal>
    </RadixTooltip.Root>
  );
}
