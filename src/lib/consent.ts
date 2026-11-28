import { z } from 'zod';

export const COOKIE_CONSENT_STORAGE_KEY = 'genial.ui.consent';

export const cookieConsentSchema = z.object({
  essential: z.literal(true).default(true),
  analytics: z.boolean().default(false),
  preferences: z.boolean().default(true),
  updatedAt: z.string(),
});

export type CookieConsentPreferences = z.infer<typeof cookieConsentSchema>;

export function getCookieConsent(): CookieConsentPreferences | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = cookieConsentSchema.safeParse(JSON.parse(raw) as unknown);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function hasAnalyticsConsent(): boolean {
  return getCookieConsent()?.analytics === true;
}

export function saveCookieConsent(prefs: CookieConsentPreferences): void {
  if (typeof window === 'undefined') return;
  try {
    const validated = cookieConsentSchema.parse(prefs);
    window.localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, JSON.stringify(validated));
  } catch {
    // ignore storage errors
  }
}
