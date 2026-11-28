import { toast as sonnerToast, type ExternalToast } from 'sonner';
import { redactSensitiveData } from '@/lib/security';

export interface NotifyOptions {
  id?: string | undefined;
  description?: string | undefined;
  duration?: number | undefined;
  action?:
    | {
        label: string;
        onClick: () => void;
      }
    | undefined;
}

function scrubMessage(text: string): string {
  // Prevent accidental leakage of bearer tokens or secret-looking query params in toasts
  return text
    .replace(/Bearer\s+[A-Za-z0-9\-._~+/]+=*/gi, 'Bearer [REDACTED]')
    .replace(/([?&](?:token|secret|password|key|code)=)[^&\s]+/gi, '$1[REDACTED]');
}

function buildOptions(opts?: NotifyOptions, defaultDuration = 4000): ExternalToast {
  const result: ExternalToast = {
    duration: opts?.duration ?? defaultDuration,
  };
  if (opts?.id) result.id = opts.id;
  if (opts?.description) result.description = scrubMessage(opts.description);
  if (opts?.action) {
    result.action = {
      label: opts.action.label,
      onClick: opts.action.onClick,
    };
  }
  return result;
}

export const notify = {
  success(title: string, opts?: NotifyOptions) {
    return sonnerToast.success(scrubMessage(title), buildOptions(opts, 4000));
  },
  info(title: string, opts?: NotifyOptions) {
    return sonnerToast.info(scrubMessage(title), buildOptions(opts, 4000));
  },
  warning(title: string, opts?: NotifyOptions) {
    return sonnerToast.warning(scrubMessage(title), buildOptions(opts, 5000));
  },
  error(title: string, opts?: NotifyOptions) {
    return sonnerToast.error(scrubMessage(title), buildOptions(opts, 6000));
  },
  loading(title: string, opts?: NotifyOptions) {
    return sonnerToast.loading(scrubMessage(title), buildOptions(opts, Number.POSITIVE_INFINITY));
  },
  undo(title: string, onUndo: () => void, opts?: Omit<NotifyOptions, 'action'>) {
    return sonnerToast.success(
      scrubMessage(title),
      buildOptions({ ...opts, action: { label: 'Undo', onClick: onUndo } }, 5000),
    );
  },
  promise<T>(
    promise: Promise<T>,
    messages: {
      loading: string;
      success: string | ((data: T) => string);
      error: string | ((err: unknown) => string);
    },
    id?: string,
  ) {
    return sonnerToast.promise(promise, {
      ...(id ? { id } : {}),
      loading: scrubMessage(messages.loading),
      success: (data) =>
        scrubMessage(
          typeof messages.success === 'function' ? messages.success(data) : messages.success,
        ),
      error: (err) => {
        const safeErr = redactSensitiveData(err);
        return scrubMessage(
          typeof messages.error === 'function' ? messages.error(safeErr) : messages.error,
        );
      },
    });
  },
  dismiss(id?: string | number) {
    sonnerToast.dismiss(id);
  },
};
