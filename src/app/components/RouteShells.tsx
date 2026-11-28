import {
  Bell,
  Calendar,
  CreditCard,
  FolderOpen,
  Inbox,
  Kanban,
  KeyRound,
  LayoutDashboard,
  Palette,
  ScrollText,
  Settings,
  Shield,
  ShieldCheck,
  UploadCloud,
  User,
  Users,
} from 'lucide-react';
import { Suspense, useEffect, useMemo, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthGuard } from '@/app/guards/AuthGuard';
import { DashboardLayout } from '@/app/layouts/DashboardLayout';
import { SettingsLayout, type SettingsNavItem } from '@/app/layouts/SettingsLayout';
import { NotFoundPage } from '@/components/shared/ErrorPages';
import type { MobileTabItem } from '@/components/shared/MobileBottomTabBar';
import type { SidebarSection } from '@/components/shared/Sidebar';
import { Skeleton } from '@/components/ui/Skeleton';
import { useI18n } from '@/hooks/useI18n';
import { commandRegistry } from '@/lib/commands';

export function PageFallback() {
  return (
    <div className="space-y-4 py-2" aria-busy="true" aria-label="Loading view">
      <Skeleton className="h-9 w-56" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Skeleton className="h-24 rounded-xl" />
        <Skeleton className="h-24 rounded-xl" />
        <Skeleton className="h-24 rounded-xl" />
        <Skeleton className="h-24 rounded-xl" />
      </div>
      <Skeleton className="h-64 w-full rounded-xl" />
    </div>
  );
}

export function LazyRoute({ children }: { children: ReactNode }) {
  return <Suspense fallback={<PageFallback />}>{children}</Suspense>;
}

export function AppShell({
  prefetchers,
}: {
  prefetchers: Record<string, () => Promise<unknown>>;
}) {
  const navigate = useNavigate();
  const { t } = useI18n();

  useEffect(() => {
    return commandRegistry.registerMany([
      {
        id: 'go-dashboard',
        label: t('nav.dashboard'),
        group: 'Navigation',
        shortcutId: 'nav.dashboard',
        icon: <LayoutDashboard className="h-4 w-4" />,
        onSelect: () => {
          void navigate('/dashboard');
        },
      },
      {
        id: 'go-users',
        label: t('nav.users'),
        group: 'Navigation',
        shortcutId: 'nav.users',
        permission: 'users:read',
        icon: <Users className="h-4 w-4" />,
        onSelect: () => {
          void navigate('/users');
        },
      },
      {
        id: 'go-billing',
        label: t('nav.billing'),
        group: 'Settings',
        permission: 'billing:view',
        icon: <CreditCard className="h-4 w-4" />,
        onSelect: () => {
          void navigate('/billing');
        },
      },
      {
        id: 'go-settings',
        label: t('nav.settings'),
        group: 'Settings',
        shortcutId: 'nav.settings',
        icon: <Settings className="h-4 w-4" />,
        onSelect: () => {
          void navigate('/settings');
        },
      },
    ]);
  }, [navigate, t]);

  const sections = useMemo<SidebarSection[]>(
    () => [
      {
        id: 'overview',
        label: t('nav.overview'),
        items: [
          {
            id: 'dashboard',
            label: t('nav.dashboard'),
            to: '/dashboard',
            icon: <LayoutDashboard className="h-4 w-4" />,
            shortcut: 'g d',
          },
          {
            id: 'inbox',
            label: t('nav.inbox'),
            to: '/inbox',
            icon: <Inbox className="h-4 w-4" />,
            badge: 1,
          },
          {
            id: 'notifications',
            label: t('nav.notifications'),
            to: '/notifications',
            icon: <Bell className="h-4 w-4" />,
          },
        ],
      },
      {
        id: 'workspace',
        label: 'Workspace',
        items: [
          {
            id: 'users',
            label: t('nav.users'),
            to: '/users',
            permission: 'users:read',
            icon: <Users className="h-4 w-4" />,
            shortcut: 'g u',
          },
          {
            id: 'team',
            label: t('nav.team'),
            to: '/team',
            permission: 'team:manage',
            icon: <Shield className="h-4 w-4" />,
          },
          {
            id: 'files',
            label: t('nav.files'),
            to: '/files',
            permission: 'files:manage',
            icon: <FolderOpen className="h-4 w-4" />,
          },
        ],
      },
      {
        id: 'workflows',
        label: t('nav.work'),
        items: [
          {
            id: 'kanban',
            label: t('nav.kanban'),
            to: '/workflows/kanban',
            icon: <Kanban className="h-4 w-4" />,
          },
          {
            id: 'calendar',
            label: t('nav.calendar'),
            to: '/workflows/calendar',
            icon: <Calendar className="h-4 w-4" />,
          },
          {
            id: 'import',
            label: t('nav.import'),
            to: '/workflows/import',
            icon: <UploadCloud className="h-4 w-4" />,
          },
        ],
      },
      {
        id: 'admin',
        label: 'Platform',
        items: [
          {
            id: 'billing',
            label: t('nav.billing'),
            to: '/billing',
            permission: 'billing:view',
            icon: <CreditCard className="h-4 w-4" />,
          },
          {
            id: 'api-keys',
            label: t('nav.apiKeys'),
            to: '/api-keys',
            permission: 'api_keys:manage',
            icon: <KeyRound className="h-4 w-4" />,
          },
          {
            id: 'audit-log',
            label: t('nav.auditLog'),
            to: '/audit-log',
            permission: 'audit:read',
            icon: <ScrollText className="h-4 w-4" />,
          },
          {
            id: 'settings',
            label: t('nav.settings'),
            to: '/settings',
            icon: <Settings className="h-4 w-4" />,
            shortcut: 'g s',
          },
          {
            id: 'design-system',
            label: t('nav.designSystem'),
            to: '/design-system',
            icon: <Palette className="h-4 w-4" />,
          },
        ],
      },
    ],
    [t],
  );

  const mobileTabs = useMemo<MobileTabItem[]>(
    () => [
      { id: 'dash', label: t('nav.dashboard'), to: '/dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
      { id: 'users', label: t('nav.users'), to: '/users', icon: <Users className="h-4 w-4" /> },
      { id: 'inbox', label: t('nav.inbox'), to: '/inbox', icon: <Inbox className="h-4 w-4" /> },
      { id: 'settings', label: t('nav.settings'), to: '/settings', icon: <Settings className="h-4 w-4" /> },
    ],
    [t],
  );

  return (
    <AuthGuard>
      <DashboardLayout
        sections={sections}
        mobileTabs={mobileTabs}
        onPrefetchRoute={(to) => {
          const loader = prefetchers[to];
          if (loader) void loader();
        }}
      />
    </AuthGuard>
  );
}

export function SettingsShell() {
  const items: readonly SettingsNavItem[] = [
    { id: 'profile', label: 'Profile', to: '/settings/profile', icon: <User className="h-4 w-4" /> },
    { id: 'appearance', label: 'Appearance & RTL', to: '/settings/appearance', icon: <Palette className="h-4 w-4" /> },
    { id: 'security', label: 'Security & MFA', to: '/settings/security', icon: <ShieldCheck className="h-4 w-4" /> },
  ];
  return <SettingsLayout items={items} />;
}

export function NotFoundRoute() {
  const navigate = useNavigate();
  return (
    <NotFoundPage
      onGoHome={() => {
        void navigate('/dashboard');
      }}
    />
  );
}
