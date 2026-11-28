import { Shield } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Switch } from '@/components/ui/Switch';
import {
  getCookieConsent,
  saveCookieConsent,
  type CookieConsentPreferences,
} from '@/lib/consent';

export interface CookieConsentProps {
  onConsentSaved?: ((prefs: CookieConsentPreferences) => void) | undefined;
  forceOpen?: boolean | undefined;
}

export function CookieConsent({ onConsentSaved, forceOpen = false }: CookieConsentProps) {
  const [visible, setVisible] = useState<boolean>(() => forceOpen || getCookieConsent() === null);
  const [showDetails, setShowDetails] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [preferences, setPreferences] = useState(true);

  if (!visible) return null;

  const commit = (nextAnalytics: boolean, nextPreferences: boolean) => {
    const payload: CookieConsentPreferences = {
      essential: true,
      analytics: nextAnalytics,
      preferences: nextPreferences,
      updatedAt: new Date().toISOString(),
    };
    saveCookieConsent(payload);
    setVisible(false);
    onConsentSaved?.(payload);
  };

  return (
    <aside
      role="dialog"
      aria-label="Cookie preferences"
      className="fixed bottom-4 end-4 z-40 w-[calc(100vw-32px)] max-w-md rounded-2xl border border-border bg-surface p-5 shadow-e5"
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-brand-subtle text-brand-text"
        >
          <Shield className="h-4 w-4" strokeWidth={1.75} />
        </span>
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-text">Privacy &amp; cookie preferences</h2>
          <p className="text-xs text-text-2">
            We use essential storage for security and sessions. Analytics remain blocked unless you
            opt in.
          </p>
        </div>
      </div>

      {showDetails ? (
        <div className="mt-4 space-y-3 border-t border-border-subtle pt-3">
          <Switch
            label="Essential"
            description="Required for CSRF protection, session safety, and theme persistence."
            checked
            disabled
          />
          <Switch
            label="Preferences"
            description="Remembers layout density and language choices."
            checked={preferences}
            onCheckedChange={setPreferences}
          />
          <Switch
            label="Product analytics"
            description="Helps us measure page speed and feature adoption without PII."
            checked={analytics}
            onCheckedChange={setAnalytics}
          />
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setShowDetails((p) => !p);
          }}
        >
          {showDetails ? 'Hide options' : 'Customize'}
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            commit(false, true);
          }}
        >
          Essential only
        </Button>
        <Button
          variant="primary"
          size="sm"
          onClick={() => {
            commit(showDetails ? analytics : true, showDetails ? preferences : true);
          }}
        >
          {showDetails ? 'Save preferences' : 'Accept all'}
        </Button>
      </div>
    </aside>
  );
}
