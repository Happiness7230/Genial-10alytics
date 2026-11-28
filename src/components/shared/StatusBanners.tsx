import { Sparkles, Wifi, WifiOff, Wrench } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Banner } from '@/components/ui/Banner';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

export function OfflineBanner() {
  const [online, setOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [showBackOnline, setShowBackOnline] = useState(false);
  const wasOfflineRef = useRef(false);

  useEffect(() => {
    const handleOffline = () => {
      wasOfflineRef.current = true;
      setOnline(false);
      setShowBackOnline(false);
    };
    const handleOnline = () => {
      setOnline(true);
      if (wasOfflineRef.current) {
        wasOfflineRef.current = false;
        setShowBackOnline(true);
        setTimeout(() => {
          setShowBackOnline(false);
        }, 4000);
      }
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  if (!online) {
    return (
      <Banner
        tone="warning"
        dismissible={false}
        icon={<WifiOff className="h-4 w-4" />}
        message="You are currently offline. Changes are queued until your connection returns."
      />
    );
  }

  if (showBackOnline) {
    return (
      <Banner
        tone="success"
        icon={<Wifi className="h-4 w-4" />}
        message="Back online. Your workspace is synced."
        onDismiss={() => {
          setShowBackOnline(false);
        }}
      />
    );
  }

  return null;
}

export function MaintenanceBanner({
  windowText,
  statusUrl,
}: {
  windowText: string;
  statusUrl?: string | undefined;
}) {
  return (
    <Banner
      id="maintenance-window"
      tone="info"
      persistDismissal
      icon={<Wrench className="h-4 w-4" />}
      message={`Scheduled maintenance: ${windowText}`}
      action={
        statusUrl
          ? {
              label: 'View status',
              onClick: () => {
                window.open(statusUrl, '_blank', 'noopener,noreferrer');
              },
            }
          : undefined
      }
    />
  );
}

export function TrialCountdown({
  daysRemaining,
  onUpgrade,
}: {
  daysRemaining: number;
  onUpgrade: () => void;
}) {
  return (
    <Banner
      id="trial-countdown"
      tone={daysRemaining <= 3 ? 'warning' : 'brand'}
      message={
        <span>
          <span className="font-mono tabular-nums font-semibold">{daysRemaining}</span>{' '}
          {daysRemaining === 1 ? 'day' : 'days'} left in your Pro trial.
        </span>
      }
      action={{ label: 'Upgrade plan', onClick: onUpgrade }}
    />
  );
}

export function UpgradePrompt({
  title = 'Unlock team audit logs & SSO',
  description = 'Upgrade to Genial Studio for SAML SSO, custom retention policies, and priority support.',
  onUpgrade,
  onLearnMore,
}: {
  title?: string | undefined;
  description?: string | undefined;
  onUpgrade: () => void;
  onLearnMore?: (() => void) | undefined;
}) {
  return (
    <Card featured padding="md">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-medium text-brand-text">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Pro workspace</span>
          </div>
          <h3 className="text-base font-semibold text-text">{title}</h3>
          <p className="text-sm text-text-2">{description}</p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {onLearnMore ? (
            <Button variant="ghost" size="sm" onClick={onLearnMore}>
              Compare plans
            </Button>
          ) : null}
          <Button variant="premium" size="sm" onClick={onUpgrade}>
            Upgrade plan
          </Button>
        </div>
      </div>
    </Card>
  );
}
