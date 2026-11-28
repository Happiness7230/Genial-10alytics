import { getEnv } from '@/lib/env';

/**
 * Registers the PWA service worker when enabled via VITE_FEATURE_PWA and supported.
 */
export async function registerPwaServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return null;
  if (!getEnv().VITE_FEATURE_PWA) return null;
  if (!('serviceWorker' in navigator)) return null;
  if (import.meta.env.DEV) return null;

  try {
    return await navigator.serviceWorker.register('/sw.js', { scope: '/' });
  } catch {
    return null;
  }
}
