import * as RadixDialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { AnimatePresence, m } from 'motion/react';
import { useCallback, useRef, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { useIsMobile } from '@/hooks/useMediaQuery';
import { cn } from '@/lib/cn';
import {
  createOverlayBackdropVariants,
  createOverlayPanelVariants,
  prefersReducedMotion,
} from '@/lib/motion';

export type DialogSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'full';

const DIALOG_WIDTHS: Record<DialogSize, string> = {
  xs: 'sm:max-w-[400px]',
  sm: 'sm:max-w-[480px]',
  md: 'sm:max-w-[560px]',
  lg: 'sm:max-w-[720px]',
  xl: 'sm:max-w-[960px]',
  full: 'sm:max-w-[calc(100vw-32px)] sm:h-[calc(100dvh-32px)]',
};

export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode | undefined;
  size?: DialogSize | undefined;
  /** When true, prompts confirmation before discarding unsaved edits on close */
  dirty?: boolean | undefined;
  footer?: ReactNode | undefined;
  mobileFullScreen?: boolean | undefined;
  children: ReactNode;
  className?: string | undefined;
}

export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  size = 'md',
  dirty = false,
  footer,
  mobileFullScreen = false,
  children,
  className,
}: DialogProps) {
  const isMobile = useIsMobile();
  const reducedMotion = prefersReducedMotion();
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const [scrollShadows, setScrollShadows] = useState({ top: false, bottom: false });
  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);

  const handleCloseAttempt = useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen && dirty) {
        setConfirmDiscardOpen(true);
        return;
      }
      onOpenChange(nextOpen);
    },
    [dirty, onOpenChange],
  );

  const updateScrollShadows = useCallback(() => {
    const el = bodyRef.current;
    if (!el) return;
    setScrollShadows({
      top: el.scrollTop > 4,
      bottom: el.scrollTop + el.clientHeight < el.scrollHeight - 4,
    });
  }, []);

  const backdropVariants = createOverlayBackdropVariants(reducedMotion);
  const panelVariants = createOverlayPanelVariants(reducedMotion);

  return (
    <>
      <RadixDialog.Root open={open} onOpenChange={handleCloseAttempt}>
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

              <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
                <RadixDialog.Content asChild>
                  <m.div
                    variants={panelVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    drag={isMobile && !mobileFullScreen ? 'y' : false}
                    dragConstraints={{ top: 0, bottom: 240 }}
                    dragElastic={{ top: 0, bottom: 0.35 }}
                    onDragEnd={(_e, info) => {
                      if (info.offset.y > 90 || info.velocity.y > 500) {
                        handleCloseAttempt(false);
                      }
                    }}
                    className={cn(
                      'relative flex w-full flex-col overflow-hidden border border-border bg-surface shadow-e5 focus:outline-none',
                      isMobile && mobileFullScreen
                        ? 'h-dvh rounded-none'
                        : 'max-h-[90dvh] rounded-t-2xl sm:max-h-[85dvh] sm:rounded-2xl',
                      DIALOG_WIDTHS[size],
                      className,
                    )}
                  >
                    {isMobile && !mobileFullScreen ? (
                      <div className="flex shrink-0 justify-center pt-2.5 pb-1">
                        <span className="h-1 w-10 rounded-full bg-border-strong" aria-hidden="true" />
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
                        <IconButton aria-label="Close dialog" variant="ghost" size="sm">
                          <X className="h-4 w-4" />
                        </IconButton>
                      </RadixDialog.Close>
                    </div>

                    <div className="relative flex min-h-0 flex-1 flex-col">
                      {scrollShadows.top ? (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-3 bg-gradient-to-b from-surface to-transparent"
                        />
                      ) : null}

                      <div
                        ref={bodyRef}
                        onScroll={updateScrollShadows}
                        className="flex-1 overflow-y-auto px-5 py-4"
                      >
                        {children}
                      </div>

                      {scrollShadows.bottom ? (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-3 bg-gradient-to-t from-surface to-transparent"
                        />
                      ) : null}
                    </div>

                    {footer ? (
                      <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-border bg-surface-2/60 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-end [&>*]:w-full sm:[&>*]:w-auto">
                        {footer}
                      </div>
                    ) : null}
                  </m.div>
                </RadixDialog.Content>
              </div>
            </RadixDialog.Portal>
          ) : null}
        </AnimatePresence>
      </RadixDialog.Root>

      <RadixDialog.Root open={confirmDiscardOpen} onOpenChange={setConfirmDiscardOpen}>
        <RadixDialog.Portal>
          <RadixDialog.Overlay className="fixed inset-0 z-[60] bg-[color:var(--backdrop)]" />
          <RadixDialog.Content className="fixed left-1/2 top-1/2 z-[60] w-[calc(100vw-32px)] max-w-[400px] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-border bg-surface p-5 shadow-e5">
            <RadixDialog.Title className="text-base font-semibold text-text">
              Discard unsaved changes?
            </RadixDialog.Title>
            <RadixDialog.Description className="mt-1.5 text-sm text-text-2">
              Your edits have not been saved and will be lost if you close this dialog.
            </RadixDialog.Description>
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setConfirmDiscardOpen(false);
                }}
              >
                Keep editing
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => {
                  setConfirmDiscardOpen(false);
                  onOpenChange(false);
                }}
              >
                Discard changes
              </Button>
            </div>
          </RadixDialog.Content>
        </RadixDialog.Portal>
      </RadixDialog.Root>
    </>
  );
}
