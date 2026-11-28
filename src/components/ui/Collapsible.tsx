import * as RadixCollapsible from '@radix-ui/react-collapsible';
import { ChevronDown } from 'lucide-react';
import type { ReactNode } from 'react';
import { useControllableState } from '@/hooks/useControllableState';
import { cn } from '@/lib/cn';

export interface CollapsibleProps {
  title: ReactNode;
  children: ReactNode;
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  className?: string | undefined;
}

export function Collapsible({
  title,
  children,
  open,
  defaultOpen = false,
  onOpenChange,
  className,
}: CollapsibleProps) {
  const [isOpen, setIsOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });

  return (
    <RadixCollapsible.Root
      open={isOpen}
      onOpenChange={setIsOpen}
      className={cn('rounded-xl border border-border bg-surface', className)}
    >
      <RadixCollapsible.Trigger className="flex w-full items-center justify-between gap-3 px-4 py-3 text-start text-sm font-medium text-text hover:bg-overlay-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]">
        <span>{title}</span>
        <ChevronDown
          className={cn(
            'h-4 w-4 shrink-0 text-text-3 transition-transform duration-base ease-out',
            isOpen && 'rotate-180',
          )}
          strokeWidth={1.5}
          aria-hidden="true"
        />
      </RadixCollapsible.Trigger>

      <RadixCollapsible.Content
        forceMount
        className="grid transition-[grid-template-rows,opacity] duration-base ease-out data-[state=closed]:grid-rows-[0fr] data-[state=closed]:opacity-0 data-[state=open]:grid-rows-[1fr] data-[state=open]:opacity-100"
      >
        <div className="overflow-hidden">
          <div className="border-t border-border-subtle px-4 py-3 text-sm text-text-2">
            {children}
          </div>
        </div>
      </RadixCollapsible.Content>
    </RadixCollapsible.Root>
  );
}
