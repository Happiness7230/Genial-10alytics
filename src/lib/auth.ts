import { z } from 'zod';
import { PERMISSIONS, type Permission, type Role } from '@/lib/permissions';
import { useUiStore } from '@/lib/ui-store';

export const authUserSchema = z.object({
  id: z.string().min(1).max(64),
  name: z.string().min(1).max(120),
  email: z.string().email().max(254),
  title: z.string().max(120).optional(),
  avatarUrl: z.string().url().optional(),
  role: z.enum(['owner', 'admin', 'member', 'viewer']),
  permissions: z.array(z.enum(PERMISSIONS)).optional(),
});

export type AuthUser = z.infer<typeof authUserSchema>;

export interface AuthSession {
  /** Strictly in-memory only; never written to localStorage/sessionStorage/IndexedDB */
  accessToken: string;
  expiresAtMs: number;
  user: AuthUser;
}

type AuthListener = (session: AuthSession | null) => void;

const AUTH_CHANNEL_NAME = 'genial-auth';

const authBroadcastSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('LOGOUT') }),
  z.object({ type: z.literal('SESSION_REFRESHED') }),
]);

let memorySession: AuthSession | null = null;
let csrfToken: string | null = null;
let loggedOutAtLeastOnce = false;
const listeners = new Set<AuthListener>();
let authChannel: BroadcastChannel | null = null;
let postLogoutHandler: (() => void) | null = null;

function notifyListeners(): void {
  for (const listener of listeners) {
    listener(memorySession);
  }
}

export function registerLogoutCleanup(handler: () => void): void {
  postLogoutHandler = handler;
}

export function initAuthBroadcastChannel(): () => void {
  if (typeof window === 'undefined') return () => undefined;

  if (typeof BroadcastChannel !== 'undefined' && !authChannel) {
    authChannel = new BroadcastChannel(AUTH_CHANNEL_NAME);
    authChannel.onmessage = (event: MessageEvent<unknown>) => {
      // Security: validate postMessage/BroadcastChannel origin & Zod payload
      if (event.origin && event.origin !== window.location.origin) return;
      const parsed = authBroadcastSchema.safeParse(event.data);
      if (!parsed.success) return;
      if (parsed.data.type === 'LOGOUT') {
        clearAuthSession({ broadcast: false });
      }
    };
  }

  // bfcache-after-logout protection: force re-check / clear if restored from back-forward cache
  const handlePageShow = (event: PageTransitionEvent) => {
    if (event.persisted && loggedOutAtLeastOnce && !memorySession) {
      postLogoutHandler?.();
      window.location.replace('/login');
    }
  };
  window.addEventListener('pageshow', handlePageShow);

  return () => {
    window.removeEventListener('pageshow', handlePageShow);
    authChannel?.close();
    authChannel = null;
  };
}

export function setCsrfToken(token: string | null): void {
  csrfToken = token;
}

export function getCsrfToken(): string {
  if (csrfToken) return csrfToken;
  if (typeof document !== 'undefined') {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]');
    if (meta?.content) return meta.content;
    const match = /(?:^|;\s*)XSRF-TOKEN=([^;]+)/.exec(document.cookie);
    if (match?.[1]) return decodeURIComponent(match[1]);
  }
  return 'genial-csrf-dev';
}

export function getAuthSession(): AuthSession | null {
  return memorySession;
}

export function getAccessToken(): string | null {
  if (!memorySession) return null;
  if (Date.now() >= memorySession.expiresAtMs) return null;
  return memorySession.accessToken;
}

export function setAuthSession(session: AuthSession): void {
  loggedOutAtLeastOnce = false;
  memorySession = {
    ...session,
    user: authUserSchema.parse(session.user),
  };
  notifyListeners();
  try {
    authChannel?.postMessage({ type: 'SESSION_REFRESHED' });
  } catch {
    // ignore closed channel
  }
}

export function clearAuthSession(options: { broadcast?: boolean } = {}): void {
  memorySession = null;
  csrfToken = null;
  loggedOutAtLeastOnce = true;
  useUiStore.getState().resetUiState();
  postLogoutHandler?.();
  notifyListeners();

  if (options.broadcast !== false) {
    try {
      authChannel?.postMessage({ type: 'LOGOUT' });
    } catch {
      // ignore closed channel
    }
  }
}

export function subscribeAuth(listener: AuthListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function createDemoSession(role: Role = 'owner', permissions?: readonly Permission[]): AuthSession {
  return {
    accessToken: `mem_${Math.random().toString(36).slice(2)}`,
    expiresAtMs: Date.now() + 15 * 60 * 1000,
    user: {
      id: 'usr_chen',
      name: 'Dr. Sarah Chen',
      email: 'sarah.chen@regionalhealth.org',
      title: 'COO · Regional Health Board',
      role,
      ...(permissions ? { permissions: [...permissions] } : {}),
    },
  };
}
