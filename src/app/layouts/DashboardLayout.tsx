import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Outlet, useLocation, useMatches, useNavigate } from 'react-router-dom';
import { CommandPalette, type AsyncCommandResult } from '@/components/shared/CommandPalette';
import { MobileBottomTabBar, type MobileTabItem } from '@/components/shared/MobileBottomTabBar';
import { ShortcutsModal } from '@/components/shared/ShortcutsModal';
import { Sidebar, type SidebarSection } from '@/components/shared/Sidebar';
import { OfflineBanner } from '@/components/shared/StatusBanners';
import { Topbar } from '@/components/shared/Topbar';
import type { BreadcrumbItem } from '@/components/ui/Breadcrumbs';
import {
  AiBoardCopilotDrawer,
  AiBoardCopilotLauncher,
} from '@/features/compass/components/AiBoardCopilotDrawer';
import { useGlobalShortcutListener, useShortcut } from '@/hooks/useShortcuts';
import { useUiStore } from '@/lib/ui-store';

export interface RouteHandle {
  title?: string;
  breadcrumbs?: readonly BreadcrumbItem[];
}

export interface DashboardLayoutProps {
  sections: readonly SidebarSection[];
  mobileTabs?: readonly MobileTabItem[] | undefined;
  onPrefetchRoute?: ((to: string) => void) | undefined;
  onAsyncPaletteSearch?:
    | ((query: string, mode: 'all' | 'people', signal: AbortSignal) => Promise<AsyncCommandResult[]>)
    | undefined;
  children?: ReactNode | undefined;
}

export function DashboardLayout({
  sections,
  mobileTabs = [],
  onPrefetchRoute,
  onAsyncPaletteSearch,
  children,
}: DashboardLayoutProps) {
  const location = useLocation();
  const matches = useMatches();
  const navigate = useNavigate();
  const mainRef = useRef<HTMLElement | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [routeAnnouncement, setRouteAnnouncement] = useState('');

  const commandPaletteOpen = useUiStore((s) => s.commandPaletteOpen);
  const setCommandPaletteOpen = useUiStore((s) => s.setCommandPaletteOpen);
  const shortcutsModalOpen = useUiStore((s) => s.shortcutsModalOpen);
  const setShortcutsModalOpen = useUiStore((s) => s.setShortcutsModalOpen);
  const toggleSidebar = useUiStore((s) => s.toggleSidebar);

  useGlobalShortcutListener();

  useShortcut('palette.open', () => {
    setCommandPaletteOpen(!commandPaletteOpen);
  });
  useShortcut('shortcuts.help', () => {
    setShortcutsModalOpen(!shortcutsModalOpen);
  });
  useShortcut('sidebar.toggle', () => {
    toggleSidebar();
  });
  useShortcut('nav.compass', () => {
    void navigate('/compass/shock-recovery');
  });
  useShortcut('nav.users', () => {
    void navigate('/users');
  });
  useShortcut('nav.settings', () => {
    void navigate('/settings');
  });

  const activeMatch = [...matches].reverse().find((m) => Boolean((m.handle as RouteHandle | undefined)?.title));
  const handle = activeMatch?.handle as RouteHandle | undefined;

  // Move focus to page h1 and announce route title on navigation
  useEffect(() => {
    const mainEl = mainRef.current;
    if (mainEl) mainEl.scrollTop = 0;

    const timer = setTimeout(() => {
      const h1 = mainEl?.querySelector<HTMLElement>('h1');
      const headingText = h1?.textContent ?? handle?.title ?? 'Capacity Compass';
      document.title = `${headingText} · Capacity Compass`;
      setRouteAnnouncement(`Navigated to ${headingText}`);
      if (h1) {
        if (!h1.hasAttribute('tabindex')) h1.setAttribute('tabindex', '-1');
        h1.focus({ preventScroll: true });
      }
    }, 30);

    return () => {
      clearTimeout(timer);
    };
  }, [handle?.title, location.pathname]);

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-bg text-text">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-brand focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-brand-foreground"
      >
        Skip to main content
      </a>

      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {routeAnnouncement}
      </div>

      <Sidebar sections={sections} onPrefetchRoute={onPrefetchRoute} />

      <div className="flex min-w-0 flex-1 flex-col">
        <OfflineBanner />
        <Topbar
          title={handle?.title}
          breadcrumbs={handle?.breadcrumbs}
          scrolled={scrolled}
        />

        <main
          ref={mainRef}
          id="main-content"
          onScroll={(event) => {
            setScrolled(event.currentTarget.scrollTop > 4);
          }}
          className={cn_main(mobileTabs.length > 0)}
        >
          <div className="mx-auto w-full max-w-[1600px] px-6 py-6 lg:px-8">
            {children ?? <Outlet />}
          </div>
        </main>
      </div>

      {mobileTabs.length > 0 ? <MobileBottomTabBar items={mobileTabs} /> : null}

      <CommandPalette
        open={commandPaletteOpen}
        onOpenChange={setCommandPaletteOpen}
        onAsyncSearch={onAsyncPaletteSearch}
      />
      <ShortcutsModal open={shortcutsModalOpen} onOpenChange={setShortcutsModalOpen} />
      <AiBoardCopilotLauncher />
      <AiBoardCopilotDrawer />
    </div>
  );
}

function cn_main(hasMobileTabs: boolean): string {
  return hasMobileTabs
    ? 'min-h-0 flex-1 overflow-y-auto pb-20 lg:pb-6'
    : 'min-h-0 flex-1 overflow-y-auto pb-6';
}
