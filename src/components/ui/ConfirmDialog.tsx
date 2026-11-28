import * as AlertDialog from '@radix-ui/react-alert-dialog';
import { AlertTriangle } from 'lucide-react';
import { useCallback, useRef, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ConfirmContext, type ConfirmOptions } from '@/hooks/useConfirm';

export interface ConfirmDialogProps extends ConfirmOptions {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'default',
  confirmText,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const [typed, setTyped] = useState('');
  const cancelRef = useRef<HTMLButtonElement | null>(null);
  const isDanger = tone === 'danger';
  const canConfirm = !confirmText || typed.trim() === confirmText;

  return (
    <AlertDialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          setTyped('');
          onCancel();
        }
      }}
    >
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-50 bg-[color:var(--backdrop)] backdrop-blur-[2px]" />
        <AlertDialog.Content
          onOpenAutoFocus={(event) => {
            // Danger tone focuses Cancel by default to protect against accidental confirmation
            if (isDanger) {
              event.preventDefault();
              cancelRef.current?.focus();
            }
          }}
          className="fixed left-1/2 top-1/2 z-50 w-[calc(100vw-32px)] max-w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-border bg-surface p-5 shadow-e5 focus:outline-none"
        >
          <div className="flex items-start gap-3">
            {isDanger ? (
              <span
                aria-hidden="true"
                className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-danger-subtle text-danger-text"
              >
                <AlertTriangle className="h-4 w-4" strokeWidth={1.75} />
              </span>
            ) : null}
            <div className="min-w-0 flex-1">
              <AlertDialog.Title className="text-base font-semibold text-text">
                {title}
              </AlertDialog.Title>
              <AlertDialog.Description className="mt-1 text-sm text-text-2">
                {description}
              </AlertDialog.Description>
            </div>
          </div>

          {confirmText ? (
            <div className="mt-4">
              <Input
                label={
                  <span>
                    Type <code className="font-mono text-xs font-semibold">{confirmText}</code> to
                    confirm
                  </span>
                }
                value={typed}
                placeholder={confirmText}
                onChange={(e) => {
                  setTyped(e.target.value);
                }}
              />
            </div>
          ) : null}

          <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <AlertDialog.Cancel asChild>
              <Button
                ref={cancelRef}
                variant="secondary"
                size="sm"
                onClick={() => {
                  setTyped('');
                  onCancel();
                }}
              >
                {cancelLabel}
              </Button>
            </AlertDialog.Cancel>

            <AlertDialog.Action asChild>
              <Button
                variant={isDanger ? 'destructive' : 'primary'}
                size="sm"
                disabled={!canConfirm}
                onClick={() => {
                  setTyped('');
                  onConfirm();
                }}
              >
                {confirmLabel}
              </Button>
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}

interface PendingConfirm {
  options: ConfirmOptions;
  resolve: (value: boolean) => void;
}

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState<PendingConfirm | null>(null);

  const confirm = useCallback((options: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      setPending({ options, resolve });
    });
  }, []);

  const settle = (result: boolean) => {
    if (!pending) return;
    pending.resolve(result);
    setPending(null);
  };

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {pending ? (
        <ConfirmDialog
          open
          {...pending.options}
          onConfirm={() => {
            settle(true);
          }}
          onCancel={() => {
            settle(false);
          }}
        />
      ) : null}
    </ConfirmContext.Provider>
  );
}
