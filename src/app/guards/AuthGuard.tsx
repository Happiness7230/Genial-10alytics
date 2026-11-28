import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { ForbiddenPage } from '@/components/shared/ErrorPages';
import { useAuth } from '@/hooks/useAuth';
import type { Permission } from '@/lib/permissions';

export interface AuthGuardProps {
  children: ReactNode;
  requiredPermission?: Permission | undefined;
  loginPath?: string | undefined;
}

/**
 * UX-only route guard. Fails closed when unauthenticated or lacking permission.
 */
export function AuthGuard({
  children,
  requiredPermission,
  loginPath = '/login',
}: AuthGuardProps) {
  const { isAuthenticated, can } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    const returnTo = encodeURIComponent(`${location.pathname}${location.search}`);
    return <Navigate to={`${loginPath}?next=${returnTo}`} replace />;
  }

  if (requiredPermission && !can(requiredPermission)) {
    return <ForbiddenPage onGoHome={() => { window.history.back(); }} />;
  }

  return <>{children}</>;
}
