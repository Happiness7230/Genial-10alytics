import * as RadixDialog from '@radix-ui/react-dialog';
import * as RadixPopover from '@radix-ui/react-popover';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { useControllableState } from '@/hooks/useControllableState';
import { useIsMobile } from '@/hooks/useMediaQuery';
import { cn } from '@/lib/cn';

export interface PopoverProps {
  trigger: ReactNode;
  children: ReactNode;
  title?: string | undefined;
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  align?: 'start' | 'center' | 'end' | undefined;
  side?: 'top' | 'right' | 'bottom' | 'left' | undefined;
  mobileDrawer?: boolean | undefined;
  className?: string | undefined;
}

export function Popover({
  trigger,
  children,
  title,
  open,
  defaultOpen = false,
  onOpenChange,
  align = 'center',
  side = 'bottom',
  mobileDrawer = false,
  className,
}: PopoverProps) {
  const isMobile = useIsMobile();
  const [isOpen, setIsOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });

  if (mobileDrawer && isMobile) {
    return (
      <RadixDialog.Root open={isOpen} onOpenChange={setIsOpen}>
        <RadixDialog.Trigger asChild>{trigger}</RadixDialog.Trigger>
        <RadixDialog.Portal>
          <RadixDialog.Overlay className="fixed inset-0 z-50 bg-[color:var(--backdrop)] backdrop-blur-[2px]" />
          <RadixDialog.Content className="fixed inset-x-0 bottom-0 z-50 max-h-[80dvh] overflow-y-auto rounded-t-2xl border-t border-border bg-surface p-4 pb-6 shadow-e5">
            <div className="mb-3 flex items-center justify-between">
              <RadixDialog.Title className="text-sm font-semibold text-text">
                {title ?? 'Options'}
              </RadixDialog.Title>
              <RadixDialog.Close asChild>
                <button
                  type="button"
                  aria-label="Close"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-text-3 hover:bg-overlay-hover hover:text-text"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </RadixDialog.Close>
            </div>
            {children}
          </RadixDialog.Content>
        </RadixDialog.Portal>
      </RadixDialog.Root>
    );
  }

  return (
    <RadixPopover.Root open={isOpen} onOpenChange={setIsOpen}>
      <RadixPopover.Trigger asChild>{trigger}</RadixPopover.Trigger>
      <RadixPopover.Portal>
        <RadixPopover.Content
          align={align}
          side={side}
          sideOffset={8}
          className={cn(
            'z-50 min-w-[220px] rounded-lg border border-border bg-surface p-3 shadow-e4 focus:outline-none',
            className,
          )}
        >
          {children}
        </RadixPopover.Content>
      </RadixPopover.Portal>
    </RadixPopover.Root>
  );
}
