import { lazy } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import {
  AppShell,
  LazyRoute,
  NotFoundRoute,
  SettingsShell,
} from '@/app/components/RouteShells';
import { AuthGuard } from '@/app/guards/AuthGuard';
import type { RouteHandle } from '@/app/layouts/DashboardLayout';

const loadShockRecoveryPage = () =>
  import('@/features/compass/pages/ShockRecoveryPage').then((m) => ({
    default: m.ShockRecoveryPage,
  }));
const loadWorkforceStrainPage = () =>
  import('@/features/compass/pages/WorkforceStrainPage').then((m) => ({
    default: m.WorkforceStrainPage,
  }));
const loadEfficiencyLeversPage = () =>
  import('@/features/compass/pages/EfficiencyLeversPage').then((m) => ({
    default: m.EfficiencyLeversPage,
  }));
const loadLoginPage = () =>
  import('@/features/auth/pages/AuthPages').then((m) => ({ default: m.LoginPage }));
const loadUsersPage = () =>
  import('@/features/users/pages/UsersPage').then((m) => ({ default: m.UsersPage }));
const loadUserDetailPage = () =>
  import('@/features/users/pages/UserDetailPage').then((m) => ({ default: m.UserDetailPage }));
const loadTeamPage = () =>
  import('@/features/team/pages/TeamPage').then((m) => ({ default: m.TeamPage }));
const loadAuditLogPage = () =>
  import('@/features/audit/pages/AuditLogPage').then((m) => ({ default: m.AuditLogPage }));
const loadFileManagerPage = () =>
  import('@/features/files/pages/FileManagerPage').then((m) => ({ default: m.FileManagerPage }));
const loadInboxPage = () =>
  import('@/features/inbox/pages/InboxPage').then((m) => ({ default: m.InboxPage }));
const loadNotificationsPage = () =>
  import('@/features/notifications/pages/NotificationsPage').then((m) => ({
    default: m.NotificationsPage,
  }));
const loadSettingsProfile = () =>
  import('@/features/settings/pages/SettingsPages').then((m) => ({
    default: m.SettingsProfilePage,
  }));
const loadSettingsAppearance = () =>
  import('@/features/settings/pages/SettingsPages').then((m) => ({
    default: m.SettingsAppearancePage,
  }));
const loadSettingsSecurity = () =>
  import('@/features/settings/pages/SettingsPages').then((m) => ({
    default: m.SettingsSecurityPage,
  }));

const ShockRecoveryPage = lazy(loadShockRecoveryPage);
const WorkforceStrainPage = lazy(loadWorkforceStrainPage);
const EfficiencyLeversPage = lazy(loadEfficiencyLeversPage);
const LoginPage = lazy(loadLoginPage);
const UsersPage = lazy(loadUsersPage);
const UserDetailPage = lazy(loadUserDetailPage);
const TeamPage = lazy(loadTeamPage);
const AuditLogPage = lazy(loadAuditLogPage);
const FileManagerPage = lazy(loadFileManagerPage);
const InboxPage = lazy(loadInboxPage);
const NotificationsPage = lazy(loadNotificationsPage);
const SettingsProfilePage = lazy(loadSettingsProfile);
const SettingsAppearancePage = lazy(loadSettingsAppearance);
const SettingsSecurityPage = lazy(loadSettingsSecurity);

const ROUTE_PREFETCHERS: Record<string, () => Promise<unknown>> = {
  '/compass/shock-recovery': loadShockRecoveryPage,
  '/compass/workforce-strain': loadWorkforceStrainPage,
  '/compass/efficiency-levers': loadEfficiencyLeversPage,
  '/users': loadUsersPage,
  '/team': loadTeamPage,
  '/audit-log': loadAuditLogPage,
  '/files': loadFileManagerPage,
  '/inbox': loadInboxPage,
  '/notifications': loadNotificationsPage,
  '/settings': loadSettingsProfile,
  '/settings/profile': loadSettingsProfile,
  '/settings/appearance': loadSettingsAppearance,
  '/settings/security': loadSettingsSecurity,
};

export const router = createBrowserRouter([
  { path: '/login', element: <LazyRoute><LoginPage /></LazyRoute> },
  {
    path: '/',
    element: <AppShell prefetchers={ROUTE_PREFETCHERS} />,
    children: [
      { index: true, element: <Navigate to="/compass/shock-recovery" replace /> },
      {
        path: 'compass/shock-recovery',
        handle: {
          title: 'Shock & Recovery',
          breadcrumbs: [{ label: 'Capacity Compass', to: '/compass/shock-recovery' }, { label: 'Shock & Recovery' }],
        } satisfies RouteHandle,
        element: <LazyRoute><ShockRecoveryPage /></LazyRoute>,
      },
      {
        path: 'compass/workforce-strain',
        handle: {
          title: 'Workforce Strain',
          breadcrumbs: [{ label: 'Capacity Compass', to: '/compass/shock-recovery' }, { label: 'Workforce Strain' }],
        } satisfies RouteHandle,
        element: <LazyRoute><WorkforceStrainPage /></LazyRoute>,
      },
      {
        path: 'compass/efficiency-levers',
        handle: {
          title: 'Efficiency Levers',
          breadcrumbs: [{ label: 'Capacity Compass', to: '/compass/shock-recovery' }, { label: 'Efficiency Levers' }],
        } satisfies RouteHandle,
        element: <LazyRoute><EfficiencyLeversPage /></LazyRoute>,
      },
      {
        path: 'users',
        handle: { title: 'Users' } satisfies RouteHandle,
        element: (
          <AuthGuard requiredPermission="users:read">
            <LazyRoute><UsersPage /></LazyRoute>
          </AuthGuard>
        ),
      },
      {
        path: 'users/:id',
        handle: { title: 'User details' } satisfies RouteHandle,
        element: (
          <AuthGuard requiredPermission="users:read">
            <LazyRoute><UserDetailPage /></LazyRoute>
          </AuthGuard>
        ),
      },
      {
        path: 'team',
        handle: { title: 'Team & Roles' } satisfies RouteHandle,
        element: (
          <AuthGuard requiredPermission="team:manage">
            <LazyRoute><TeamPage /></LazyRoute>
          </AuthGuard>
        ),
      },
      {
        path: 'audit-log',
        handle: { title: 'Audit Log' } satisfies RouteHandle,
        element: (
          <AuthGuard requiredPermission="audit:read">
            <LazyRoute><AuditLogPage /></LazyRoute>
          </AuthGuard>
        ),
      },
      {
        path: 'files',
        handle: { title: 'Files' } satisfies RouteHandle,
        element: (
          <AuthGuard requiredPermission="files:manage">
            <LazyRoute><FileManagerPage /></LazyRoute>
          </AuthGuard>
        ),
      },
      {
        path: 'inbox',
        handle: { title: 'Inbox' } satisfies RouteHandle,
        element: <LazyRoute><InboxPage /></LazyRoute>,
      },
      {
        path: 'notifications',
        handle: { title: 'Notifications' } satisfies RouteHandle,
        element: <LazyRoute><NotificationsPage /></LazyRoute>,
      },
      {
        path: 'settings',
        element: <SettingsShell />,
        children: [
          { index: true, element: <Navigate to="/settings/profile" replace /> },
          {
            path: 'profile',
            handle: { title: 'Profile settings' } satisfies RouteHandle,
            element: <LazyRoute><SettingsProfilePage /></LazyRoute>,
          },
          {
            path: 'appearance',
            handle: { title: 'Appearance & RTL' } satisfies RouteHandle,
            element: <LazyRoute><SettingsAppearancePage /></LazyRoute>,
          },
          {
            path: 'security',
            handle: { title: 'Security settings' } satisfies RouteHandle,
            element: <LazyRoute><SettingsSecurityPage /></LazyRoute>,
          },
        ],
      },
      { path: '*', element: <NotFoundRoute /> },
    ],
  },
]);
