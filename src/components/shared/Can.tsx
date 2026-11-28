import type { ReactNode } from 'react';
import { hasPermission, type Permission, type PermissionSubject } from '@/lib/permissions';

export interface CanProps {
  subject: PermissionSubject | null | undefined;
  permission: Permission;
  fallback?: ReactNode | undefined;
  children: ReactNode;
}

/**
 * UX-only visibility gate. Fails closed when subject is missing or lacks permission.
 * Backend API endpoints must independently enforce all authorization rules.
 */
export function Can({ subject, permission, fallback = null, children }: CanProps) {
  if (!hasPermission(subject, permission)) {
    return <>{fallback}</>;
  }
  return <>{children}</>;
}
