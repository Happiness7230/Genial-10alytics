import * as RadixDialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { AnimatePresence, m } from 'motion/react';
import { useState, type ReactNode } from 'react';
import { IconButton } from '@/components/ui/IconButton';
import { cn } from '@/lib/cn';
import { createOverlayBackdropVariants, prefersReducedMotion, SPRING } from '@/lib/motion';

export type DrawerSide = 'left' | 'right' | 'bottom';
export type DrawerSize = 'sm' | 'md' | 'lg';

const DRAWER_WIDTHS: Record<DrawerSize, string> = {
  sm: 'sm:max-w-[400px]',
  md: 'sm:max-w-[560px]',
  lg: 'sm:max-w-[720px]',
};

export interface DrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  side?: DrawerSide | undefined;
  size?: DrawerSize | undefined;
  title: ReactNode;
  description?: ReactNode | undefined;
  snapPoints?: readonly number[] | undefined;
  footer?: ReactNode | undefined;
  children: ReactNode;
  className?: string | undefined;
}

export function Drawer({
  open,
  onOpenChange,
  side = 'right',
  size = 'sm',
  title,
  description,
  snapPoints,
  footer,
  children,
  className,
}: DrawerProps) {
  const reducedMotion = prefersReducedMotion();
  const [snapIndex, setSnapIndex] = useState(0);
  const backdropVariants = createOverlayBackdropVariants(reducedMotion);

  const activeSnap =
    side === 'bottom' && snapPoints && snapPoints.length > 0
      ? (snapPoints[snapIndex] ?? snapPoints[0] ?? 70)
      : undefined;

  const initialPos =
    reducedMotion
      ? { opacity: 0 }
      : side === 'right'
        ? { x: '100%' }
        : side === 'left'
          ? { x: '-100%' }
          : { y: '100%' };

  const targetPos = reducedMotion ? { opacity: 1 } : { x: 0, y: 0 };

  return (
    <RadixDialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open ? (
          <RadixDialog.Portal forceMount>
            <RadixDialog.Overlay asChild>
              <m.div
                variants={backdropVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="fixed inset-0 z-50 bg-[color:var(--backdrop)] backdrop-blur-[2px]"
              />
            </RadixDialog.Overlay>

            <RadixDialog.Content asChild>
              <m.div
                initial={initialPos}
                animate={targetPos}
                exit={initialPos}
                transition={reducedMotion ? { duration: 0.08 } : SPRING.layout}
                drag={side === 'bottom' ? 'y' : 'x'}
                dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
                dragElastic={0.25}
                onDragEnd={(_e, info) => {
                  const shouldClose =
                    (side === 'right' && (info.offset.x > 100 || info.velocity.x > 500)) ||
                    (side === 'left' && (info.offset.x < -100 || info.velocity.x < -500)) ||
                    (side === 'bottom' && (info.offset.y > 100 || info.velocity.y > 500));
                  if (shouldClose) onOpenChange(false);
                }}
                style={activeSnap ? { height: `${activeSnap}dvh` } : {}}
                className={cn(
                  'fixed z-50 flex flex-col border-border bg-surface shadow-e5 focus:outline-none',
                  side === 'right' && cn('inset-y-0 end-0 w-full border-s', DRAWER_WIDTHS[size]),
                  side === 'left' && cn('inset-y-0 start-0 w-full border-e', DRAWER_WIDTHS[size]),
                  side === 'bottom' && 'inset-x-0 bottom-0 max-h-[92dvh] rounded-t-2xl border-t',
                  className,
                )}
              >
                {side === 'bottom' ? (
                  <div className="flex shrink-0 items-center justify-center gap-2 pt-2.5 pb-1">
                    <span className="h-1 w-10 rounded-full bg-border-strong" aria-hidden="true" />
                    {snapPoints && snapPoints.length > 1 ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSnapIndex((prev) => (prev + 1) % snapPoints.length);
                        }}
                        className="rounded-xs px-1.5 py-0.5 text-[10px] font-medium text-text-3 hover:bg-overlay-hover hover:text-text"
                      >
                        Resize
                      </button>
                    ) : null}
                  </div>
                ) : null}

                <div className="flex shrink-0 items-start justify-between gap-4 border-b border-border px-5 py-4">
                  <div className="min-w-0 flex-1">
                    <RadixDialog.Title className="text-lg font-semibold leading-7 text-text">
                      {title}
                    </RadixDialog.Title>
                    {description ? (
                      <RadixDialog.Description className="mt-0.5 text-sm text-text-2">
                        {description}
                      </RadixDialog.Description>
                    ) : null}
                  </div>

                  <RadixDialog.Close asChild>
                    <IconButton aria-label="Close drawer" variant="ghost" size="sm">
                      <X className="h-4 w-4" />
                    </IconButton>
                  </RadixDialog.Close>
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>

                {footer ? (
                  <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-border bg-surface-2/60 px-5 py-3.5">
                    {footer}
                  </div>
                ) : null}
              </m.div>
            </RadixDialog.Content>
          </RadixDialog.Portal>
        ) : null}
      </AnimatePresence>
    </RadixDialog.Root>
  );
}
