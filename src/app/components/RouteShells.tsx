import {
  Activity,
  Bell,
  FolderOpen,
  Gauge,
  HeartPulse,
  Palette,
  ScrollText,
  Settings,
  Shield,
  ShieldCheck,
  Sparkles,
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
import { useCopilotStore } from '@/features/compass/store/copilotStore';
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
        id: 'go-shock-recovery',
        label: t('nav.shockRecovery'),
        group: 'Navigation',
        shortcutId: 'nav.compass',
        icon: <Activity className="h-4 w-4" />,
        onSelect: () => {
          void navigate('/compass/shock-recovery');
        },
      },
      {
        id: 'go-workforce-strain',
        label: t('nav.workforceStrain'),
        group: 'Navigation',
        icon: <HeartPulse className="h-4 w-4" />,
        onSelect: () => {
          void navigate('/compass/workforce-strain');
        },
      },
      {
        id: 'go-efficiency-levers',
        label: t('nav.efficiencyLevers'),
        group: 'Navigation',
        icon: <Gauge className="h-4 w-4" />,
        onSelect: () => {
          void navigate('/compass/efficiency-levers');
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
        id: 'go-files',
        label: 'Health Authority CSV Import',
        group: 'Navigation',
        permission: 'files:manage',
        icon: <FolderOpen className="h-4 w-4" />,
        onSelect: () => {
          void navigate('/files');
        },
      },
      {
        id: 'open-ai-copilot',
        label: 'Ask AI Board Copilot',
        group: 'Actions',
        icon: <Sparkles className="h-4 w-4" />,
        onSelect: () => {
          useCopilotStore.getState().openWithPrompt();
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
        id: 'dashboards',
        label: t('nav.compass'),
        items: [
          {
            id: 'shock-recovery',
            label: t('nav.shockRecovery'),
            to: '/compass/shock-recovery',
            icon: <Activity className="h-4 w-4" />,
            shortcut: 'g c',
          },
          {
            id: 'workforce-strain',
            label: t('nav.workforceStrain'),
            to: '/compass/workforce-strain',
            icon: <HeartPulse className="h-4 w-4" />,
          },
          {
            id: 'efficiency-levers',
            label: t('nav.efficiencyLevers'),
            to: '/compass/efficiency-levers',
            icon: <Gauge className="h-4 w-4" />,
          },
        ],
      },
      {
        id: 'workspace',
        label: 'Workspace',
        items: [
          {
            id: 'files',
            label: t('nav.files'),
            to: '/files',
            permission: 'files:manage',
            icon: <FolderOpen className="h-4 w-4" />,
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
        id: 'admin',
        label: 'Administration',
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
        ],
      },
    ],
    [t],
  );

  const mobileTabs = useMemo<MobileTabItem[]>(
    () => [
      { id: 'shock', label: 'Shock', to: '/compass/shock-recovery', icon: <Activity className="h-4 w-4" /> },
      { id: 'workforce', label: 'Workforce', to: '/compass/workforce-strain', icon: <HeartPulse className="h-4 w-4" /> },
      { id: 'levers', label: 'Levers', to: '/compass/efficiency-levers', icon: <Gauge className="h-4 w-4" /> },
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
        void navigate('/compass/shock-recovery');
      }}
    />
  );
}
