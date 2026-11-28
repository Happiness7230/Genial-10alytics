import { useQueryClient } from '@tanstack/react-query';
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { AuthContext, type AuthContextValue } from '@/hooks/useAuth';
import {
  clearAuthSession,
  createDemoSession,
  getAuthSession,
  initAuthBroadcastChannel,
  registerLogoutCleanup,
  setAuthSession,
  subscribeAuth,
  type AuthSession,
} from '@/lib/auth';
import { getEnv } from '@/lib/env';
import { hasPermission, type Permission } from '@/lib/permissions';

const IDLE_WARNING_MS = 14 * 60 * 1000;
const IDLE_LOGOUT_MS = 15 * 60 * 1000;

export function AuthProvider({
  children,
  defaultDemoSession = true,
}: {
  children: ReactNode;
  defaultDemoSession?: boolean | undefined;
}) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<AuthSession | null>(() => {
    const existing = getAuthSession();
    if (existing) return existing;
    if (defaultDemoSession && getEnv().VITE_ENABLE_MSW) {
      const demo = createDemoSession('owner');
      setAuthSession(demo);
      return demo;
    }
    return null;
  });

  const [idleWarningOpen, setIdleWarningOpen] = useState(false);

  useEffect(() => {
    registerLogoutCleanup(() => {
      queryClient.clear();
    });
    const unsubAuth = subscribeAuth((next) => {
      setSession(next);
    });
    const latest = getAuthSession();
    if (latest) {
      setSession(latest);
    }
    const unsubChannel = initAuthBroadcastChannel();
    return () => {
      unsubAuth();
      unsubChannel();
    };
  }, [queryClient]);

  const logout = useCallback(async () => {
    try {
      const env = getEnv();
      await fetch(`${env.VITE_API_BASE_URL}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      }).catch(() => undefined);
    } finally {
      clearAuthSession({ broadcast: true });
      queryClient.clear();
      setIdleWarningOpen(false);
    }
  }, [queryClient]);

  // Idle timeout monitor with accessible warning before session clear
  useEffect(() => {
    if (!session) return;
    let warnTimer: ReturnType<typeof setTimeout> | null = null;
    let logoutTimer: ReturnType<typeof setTimeout> | null = null;

    const resetTimers = () => {
      if (warnTimer) clearTimeout(warnTimer);
      if (logoutTimer) clearTimeout(logoutTimer);
      setIdleWarningOpen(false);
      warnTimer = setTimeout(() => {
        setIdleWarningOpen(true);
      }, IDLE_WARNING_MS);
      logoutTimer = setTimeout(() => {
        void logout();
      }, IDLE_LOGOUT_MS);
    };

    const events = ['pointerdown', 'keydown', 'scroll', 'focus'] as const;
    for (const ev of events) window.addEventListener(ev, resetTimers, { passive: true });
    resetTimers();

    return () => {
      if (warnTimer) clearTimeout(warnTimer);
      if (logoutTimer) clearTimeout(logoutTimer);
      for (const ev of events) window.removeEventListener(ev, resetTimers);
    };
  }, [logout, session]);

  const loginWithSession = useCallback((next: AuthSession) => {
    setAuthSession(next);
  }, []);

  const can = useCallback(
    (permission: Permission) => hasPermission(session?.user, permission),
    [session?.user],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      isAuthenticated: Boolean(session),
      loginWithSession,
      logout,
      can,
    }),
    [can, loginWithSession, logout, session],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
      <Dialog
        open={idleWarningOpen}
        onOpenChange={setIdleWarningOpen}
        size="xs"
        title="Still working?"
        description="For your security, your session will sign out soon due to inactivity."
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                void logout();
              }}
            >
              Sign out now
            </Button>
            <Button
              onClick={() => {
                setIdleWarningOpen(false);
              }}
            >
              Stay signed in
            </Button>
          </>
        }
      >
        <p className="text-sm text-text-2">
          Any unsaved form drafts remain intact until you sign out.
        </p>
      </Dialog>
    </AuthContext.Provider>
  );
}
