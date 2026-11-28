import { AlertTriangle, Clock, Lock, RefreshCw, ServerCrash, WifiOff, Wrench } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { CopyButton } from '@/components/ui/CopyButton';
import { Card } from '@/components/ui/Card';

export interface ErrorPageProps {
  code?: string | undefined;
  title: string;
  description: string;
  icon?: ReactNode | undefined;
  primaryAction?:
    | {
        label: string;
        onClick: () => void;
        disabled?: boolean | undefined;
      }
    | undefined;
  secondaryAction?:
    | {
        label: string;
        onClick: () => void;
      }
    | undefined;
  redactedDetails?: string | undefined;
}

export function ErrorPageTemplate({
  code,
  title,
  description,
  icon,
  primaryAction,
  secondaryAction,
  redactedDetails,
}: ErrorPageProps) {
  return (
    <main className="flex min-h-[70dvh] items-center justify-center px-4 py-12">
      <Card padding="lg" className="w-full max-w-md text-center shadow-e2">
        <div className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-surface-2 text-text-2">
          {icon ?? <AlertTriangle className="h-5 w-5" strokeWidth={1.5} />}
        </div>

        {code ? (
          <p className="font-mono text-xs font-medium uppercase tracking-widest text-text-3">
            Error {code}
          </p>
        ) : null}

        <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-text">{title}</h1>
        <p className="mt-2 text-sm text-text-2">{description}</p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          {primaryAction ? (
            <Button
              variant="primary"
              size="md"
              disabled={primaryAction.disabled}
              onClick={primaryAction.onClick}
            >
              {primaryAction.label}
            </Button>
          ) : null}
          {secondaryAction ? (
            <Button variant="secondary" size="md" onClick={secondaryAction.onClick}>
              {secondaryAction.label}
            </Button>
          ) : null}
          {redactedDetails ? (
            <CopyButton
              value={redactedDetails}
              label="Copy error details"
              variant="ghost"
              size="md"
            />
          ) : null}
        </div>
      </Card>
    </main>
  );
}

export function ForbiddenPage({ onGoHome }: { onGoHome: () => void }) {
  return (
    <ErrorPageTemplate
      code="403"
      icon={<Lock className="h-5 w-5 text-warning-text" />}
      title="Access restricted"
      description="You do not have permission to view this resource. Contact a workspace administrator if you need access."
      primaryAction={{ label: 'Return to dashboard', onClick: onGoHome }}
    />
  );
}

export function NotFoundPage({ onGoHome }: { onGoHome: () => void }) {
  return (
    <ErrorPageTemplate
      code="404"
      title="Page not found"
      description="The page you requested does not exist or may have been moved."
      primaryAction={{ label: 'Return to dashboard', onClick: onGoHome }}
    />
  );
}

export function RateLimitedPage({
  retryAfterSeconds = 30,
  onRetry,
}: {
  retryAfterSeconds?: number | undefined;
  onRetry: () => void;
}) {
  const [remaining, setRemaining] = useState(retryAfterSeconds);

  useEffect(() => {
    setRemaining(retryAfterSeconds);
  }, [retryAfterSeconds]);

  useEffect(() => {
    if (remaining <= 0) return;
    const timer = setTimeout(() => {
      setRemaining((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => {
      clearTimeout(timer);
    };
  }, [remaining]);

  return (
    <ErrorPageTemplate
      code="429"
      icon={<Clock className="h-5 w-5 text-warning-text" />}
      title="Too many requests"
      description="We temporarily paused requests to protect your workspace. You can retry once the cooldown ends."
      primaryAction={{
        label: remaining > 0 ? `Retry in ${remaining}s` : 'Retry now',
        disabled: remaining > 0,
        onClick: onRetry,
      }}
    />
  );
}

export function ServerErrorPage({
  requestId,
  onRetry,
}: {
  requestId?: string | undefined;
  onRetry: () => void;
}) {
  const safeDetails = JSON.stringify({
    code: 500,
    requestId: requestId ?? 'unavailable',
    timestamp: new Date().toISOString(),
  });

  return (
    <ErrorPageTemplate
      code="500"
      icon={<ServerCrash className="h-5 w-5 text-danger-text" />}
      title="Something went wrong"
      description="Our servers ran into an unexpected error. Your work is safe; try again in a moment."
      primaryAction={{ label: 'Try again', onClick: onRetry }}
      redactedDetails={safeDetails}
    />
  );
}

export function OfflinePage({ onRetry }: { onRetry: () => void }) {
  return (
    <ErrorPageTemplate
      icon={<WifiOff className="h-5 w-5 text-warning-text" />}
      title="You are offline"
      description="Check your internet connection and try again."
      primaryAction={{ label: 'Reconnect', onClick: onRetry }}
    />
  );
}

export function MaintenancePage() {
  return (
    <ErrorPageTemplate
      icon={<Wrench className="h-5 w-5 text-info-text" />}
      title="Scheduled maintenance"
      description="Genial is undergoing brief maintenance to keep things fast and reliable. We will be right back."
    />
  );
}

export function SessionExpiredPage({ onSignIn }: { onSignIn: () => void }) {
  return (
    <ErrorPageTemplate
      code="401"
      icon={<Lock className="h-5 w-5 text-warning-text" />}
      title="Session expired"
      description="For your security, you were signed out after inactivity. Sign in again to continue."
      primaryAction={{ label: 'Sign in', onClick: onSignIn }}
    />
  );
}

export function ChunkLoadErrorPage({
  onReload = () => {
    window.location.reload();
  },
}: {
  onReload?: (() => void) | undefined;
}) {
  return (
    <ErrorPageTemplate
      icon={<RefreshCw className="h-5 w-5 text-brand-text" />}
      title="A newer version is available"
      description="The application updated while your tab was open. Reload to fetch the latest bundle."
      primaryAction={{ label: 'Reload app', onClick: onReload }}
    />
  );
}
