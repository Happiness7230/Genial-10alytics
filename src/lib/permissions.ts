export const PERMISSIONS = [
  'dashboard:view',
  'users:read',
  'users:write',
  'users:delete',
  'billing:view',
  'billing:manage',
  'team:manage',
  'api_keys:manage',
  'webhooks:manage',
  'audit:read',
  'settings:manage',
  'files:manage',
] as const;

export type Permission = (typeof PERMISSIONS)[number];

export type Role = 'owner' | 'admin' | 'member' | 'viewer';

export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  owner: PERMISSIONS,
  admin: [
    'dashboard:view',
    'users:read',
    'users:write',
    'users:delete',
    'billing:view',
    'team:manage',
    'api_keys:manage',
    'webhooks:manage',
    'audit:read',
    'settings:manage',
    'files:manage',
  ],
  member: ['dashboard:view', 'users:read', 'users:write', 'files:manage'],
  viewer: ['dashboard:view', 'users:read'],
};

export interface PermissionSubject {
  role: Role;
  permissions?: readonly Permission[] | undefined;
}

/**
 * UX-only permission helper. Never treat frontend permission checks as authorization;
 * the backend is always the authority.
 */
export function hasPermission(
  subject: PermissionSubject | null | undefined,
  permission: Permission,
): boolean {
  if (!subject) return false;
  if (subject.permissions && subject.permissions.length > 0) {
    return subject.permissions.includes(permission);
  }
  return ROLE_PERMISSIONS[subject.role].includes(permission);
}

export function hasAnyPermission(
  subject: PermissionSubject | null | undefined,
  permissions: readonly Permission[],
): boolean {
  return permissions.some((p) => hasPermission(subject, p));
}
