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

const loadLoginPage = () =>
  import('@/features/auth/pages/AuthPages').then((m) => ({ default: m.LoginPage }));
const loadSignupPage = () =>
  import('@/features/auth/pages/AuthPages').then((m) => ({ default: m.SignupPage }));
const loadForgotPage = () =>
  import('@/features/auth/pages/AuthPages').then((m) => ({ default: m.ForgotPasswordPage }));
const loadResetPage = () =>
  import('@/features/auth/pages/AuthPages').then((m) => ({ default: m.ResetPasswordPage }));
const loadDashboardPage = () =>
  import('@/features/dashboard/pages/DashboardPage').then((m) => ({ default: m.DashboardPage }));
const loadUsersPage = () =>
  import('@/features/users/pages/UsersPage').then((m) => ({ default: m.UsersPage }));
const loadUserDetailPage = () =>
  import('@/features/users/pages/UserDetailPage').then((m) => ({ default: m.UserDetailPage }));
const loadTeamPage = () =>
  import('@/features/team/pages/TeamPage').then((m) => ({ default: m.TeamPage }));
const loadBillingPage = () =>
  import('@/features/billing/pages/BillingPage').then((m) => ({ default: m.BillingPage }));
const loadApiKeysPage = () =>
  import('@/features/developer/pages/ApiKeysWebhooksPage').then((m) => ({
    default: m.ApiKeysWebhooksPage,
  }));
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
const loadKanbanPage = () =>
  import('@/features/workflows/pages/WorkflowPages').then((m) => ({ default: m.KanbanPage }));
const loadCalendarPage = () =>
  import('@/features/workflows/pages/WorkflowPages').then((m) => ({ default: m.CalendarPage }));
const loadImportPage = () =>
  import('@/features/workflows/pages/WorkflowPages').then((m) => ({ default: m.ImportPage }));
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
const loadDesignSystemPage = () =>
  import('@/features/design-system/pages/DesignSystemPage').then((m) => ({
    default: m.DesignSystemPage,
  }));

const LoginPage = lazy(loadLoginPage);
const SignupPage = lazy(loadSignupPage);
const ForgotPasswordPage = lazy(loadForgotPage);
const ResetPasswordPage = lazy(loadResetPage);
const DashboardPage = lazy(loadDashboardPage);
const UsersPage = lazy(loadUsersPage);
const UserDetailPage = lazy(loadUserDetailPage);
const TeamPage = lazy(loadTeamPage);
const BillingPage = lazy(loadBillingPage);
const ApiKeysWebhooksPage = lazy(loadApiKeysPage);
const AuditLogPage = lazy(loadAuditLogPage);
const FileManagerPage = lazy(loadFileManagerPage);
const InboxPage = lazy(loadInboxPage);
const NotificationsPage = lazy(loadNotificationsPage);
const KanbanPage = lazy(loadKanbanPage);
const CalendarPage = lazy(loadCalendarPage);
const ImportPage = lazy(loadImportPage);
const SettingsProfilePage = lazy(loadSettingsProfile);
const SettingsAppearancePage = lazy(loadSettingsAppearance);
const SettingsSecurityPage = lazy(loadSettingsSecurity);
const DesignSystemPage = lazy(loadDesignSystemPage);

const ROUTE_PREFETCHERS: Record<string, () => Promise<unknown>> = {
  '/dashboard': loadDashboardPage,
  '/users': loadUsersPage,
  '/team': loadTeamPage,
  '/billing': loadBillingPage,
  '/api-keys': loadApiKeysPage,
  '/audit-log': loadAuditLogPage,
  '/files': loadFileManagerPage,
  '/inbox': loadInboxPage,
  '/notifications': loadNotificationsPage,
  '/workflows/kanban': loadKanbanPage,
  '/workflows/calendar': loadCalendarPage,
  '/workflows/import': loadImportPage,
  '/settings': loadSettingsProfile,
  '/settings/profile': loadSettingsProfile,
  '/settings/appearance': loadSettingsAppearance,
  '/settings/security': loadSettingsSecurity,
  '/design-system': loadDesignSystemPage,
};

export const router = createBrowserRouter([
  { path: '/login', element: <LazyRoute><LoginPage /></LazyRoute> },
  { path: '/signup', element: <LazyRoute><SignupPage /></LazyRoute> },
  { path: '/forgot-password', element: <LazyRoute><ForgotPasswordPage /></LazyRoute> },
  { path: '/reset-password', element: <LazyRoute><ResetPasswordPage /></LazyRoute> },
  {
    path: '/',
    element: <AppShell prefetchers={ROUTE_PREFETCHERS} />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      {
        path: 'dashboard',
        handle: { title: 'Dashboard' } satisfies RouteHandle,
        element: <LazyRoute><DashboardPage /></LazyRoute>,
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
        path: 'billing',
        handle: { title: 'Billing' } satisfies RouteHandle,
        element: (
          <AuthGuard requiredPermission="billing:view">
            <LazyRoute><BillingPage /></LazyRoute>
          </AuthGuard>
        ),
      },
      {
        path: 'api-keys',
        handle: { title: 'API Keys & Webhooks' } satisfies RouteHandle,
        element: (
          <AuthGuard requiredPermission="api_keys:manage">
            <LazyRoute><ApiKeysWebhooksPage /></LazyRoute>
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
        path: 'workflows/kanban',
        handle: { title: 'Kanban' } satisfies RouteHandle,
        element: <LazyRoute><KanbanPage /></LazyRoute>,
      },
      {
        path: 'workflows/calendar',
        handle: { title: 'Calendar' } satisfies RouteHandle,
        element: <LazyRoute><CalendarPage /></LazyRoute>,
      },
      {
        path: 'workflows/import',
        handle: { title: 'Import' } satisfies RouteHandle,
        element: <LazyRoute><ImportPage /></LazyRoute>,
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
      {
        path: 'design-system',
        handle: { title: 'Design System' } satisfies RouteHandle,
        element: <LazyRoute><DesignSystemPage /></LazyRoute>,
      },
      { path: '*', element: <NotFoundRoute /> },
    ],
  },
]);
