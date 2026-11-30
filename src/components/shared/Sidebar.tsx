import * as Popover from '@radix-ui/react-popover';
import {
  Check,
  ChevronDown,
  ChevronsUpDown,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
} from 'lucide-react';
import { m } from 'motion/react';
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { Input } from '@/components/ui/Input';
import { Tooltip } from '@/components/ui/Tooltip';
import { useAuth } from '@/hooks/useAuth';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/lib/cn';
import { SPRING } from '@/lib/motion';
import type { Permission } from '@/lib/permissions';
import { useUiStore } from '@/lib/ui-store';

export interface SidebarNavItem {
  id: string;
  label: string;
  to: string;
  icon: ReactNode;
  badge?: string | number | undefined;
  shortcut?: string | undefined;
  permission?: Permission | undefined;
  children?: readonly Omit<SidebarNavItem, 'children' | 'icon'>[] | undefined;
}

export interface SidebarSection {
  id: string;
  label: string;
  items: readonly SidebarNavItem[];
}

export interface SidebarProps {
  sections: readonly SidebarSection[];
  onPrefetchRoute?: ((to: string) => void) | undefined;
  className?: string | undefined;
}

function SidebarBody({
  sections,
  rail,
  onNavigate,
  onPrefetchRoute,
}: {
  sections: readonly SidebarSection[];
  rail: boolean;
  onNavigate?: (() => void) | undefined;
  onPrefetchRoute?: ((to: string) => void) | undefined;
}) {
  const { user, can } = useAuth();
  const location = useLocation();
  const indicatorId = useId();
  const navRef = useRef<HTMLElement | null>(null);
  const prefetchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const workspaces = useUiStore((s) => s.workspaces);
  const activeWorkspaceId = useUiStore((s) => s.activeWorkspaceId);
  const setActiveWorkspace = useUiStore((s) => s.setActiveWorkspace);
  const addWorkspace = useUiStore((s) => s.addWorkspace);
  const toggleSidebar = useUiStore((s) => s.toggleSidebar);

  const [wsOpen, setWsOpen] = useState(false);
  const [wsQuery, setWsQuery] = useState('');
  const [newWsName, setNewWsName] = useState('');
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(() => new Set());

  const activeWorkspace = workspaces.find((w) => w.id === activeWorkspaceId) ?? workspaces[0];
  const filteredWorkspaces = useMemo(
    () =>
      workspaces.filter((w) =>
        w.name.toLowerCase().includes(wsQuery.trim().toLowerCase()),
      ),
    [workspaces, wsQuery],
  );

  const filteredSections = useMemo(
    () =>
      sections
        .map((sec) => ({
          ...sec,
          items: sec.items.filter((item) => !item.permission || can(item.permission)),
        }))
        .filter((sec) => sec.items.length > 0),
    [can, sections],
  );

  useEffect(() => {
    return () => {
      if (prefetchTimerRef.current) clearTimeout(prefetchTimerRef.current);
    };
  }, []);

  const schedulePrefetch = (to: string) => {
    if (!onPrefetchRoute) return;
    if (prefetchTimerRef.current) clearTimeout(prefetchTimerRef.current);
    prefetchTimerRef.current = setTimeout(() => {
      onPrefetchRoute(to);
    }, 150);
  };

  useEffect(() => {
    const navEl = navRef.current;
    if (!navEl) return;

    const handleNavKeyDown = (event: KeyboardEvent) => {
      if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
      const links = Array.from(
        navEl.querySelectorAll<HTMLElement>('a[href], button[data-nav-item="true"]'),
      );
      if (links.length === 0) return;
      const currentIndex = links.indexOf(document.activeElement as HTMLElement);
      event.preventDefault();
      if (event.key === 'Home') {
        links[0]?.focus();
      } else if (event.key === 'End') {
        links[links.length - 1]?.focus();
      } else if (event.key === 'ArrowDown') {
        links[(currentIndex + 1) % links.length]?.focus();
      } else if (event.key === 'ArrowUp') {
        links[(currentIndex - 1 + links.length) % links.length]?.focus();
      }
    };

    navEl.addEventListener('keydown', handleNavKeyDown);
    return () => {
      navEl.removeEventListener('keydown', handleNavKeyDown);
    };
  }, []);

  return (
    <div className="flex h-full flex-col bg-surface text-text">
      {/* Workspace switcher header — h-16 = 64px per spec */}
      <div className="flex h-16 shrink-0 items-center justify-between gap-1 border-b border-border px-3">
        <Popover.Root open={wsOpen} onOpenChange={setWsOpen}>
          <Popover.Trigger asChild>
            <button
              type="button"
              aria-label="Switch workspace"
              className={cn(
                'flex min-w-0 flex-1 items-center gap-3 rounded-lg p-1 text-start transition-colors hover:bg-overlay-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]',
                rail && 'justify-center px-0',
              )}
            >
              {/* Logo 32×32 */}
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand text-xs font-bold text-brand-foreground shadow-xs">
                {activeWorkspace?.name.slice(0, 1).toUpperCase() ?? 'G'}
              </span>
              {!rail ? (
                <>
                  <span className="min-w-0 flex-1">
                    {/* 14px semibold lh-20px */}
                    <span className="block truncate text-sm font-semibold leading-5 text-text" title={activeWorkspace?.name}>
                      {activeWorkspace?.name ?? 'Genial'}
                    </span>
                    {/* 12px muted lh-16px */}
                    <span className="block truncate text-xs leading-4 capitalize text-text-3">
                      {activeWorkspace?.plan ?? 'pro'} plan
                    </span>
                  </span>
                  <ChevronsUpDown className="h-4 w-4 shrink-0 text-text-3" aria-hidden="true" />
                </>
              ) : null}
            </button>
          </Popover.Trigger>

          <Popover.Portal>
            <Popover.Content
              align="start"
              sideOffset={6}
              className="z-50 w-64 space-y-2 rounded-xl border border-border bg-surface p-2.5 shadow-e4"
            >
              <Input
                size="sm"
                placeholder="Find workspace..."
                value={wsQuery}
                onChange={(e) => {
                  setWsQuery(e.target.value);
                }}
              />
              <ul className="max-h-40 space-y-0.5 overflow-y-auto">
                {filteredWorkspaces.map((ws) => {
                  const selected = ws.id === activeWorkspaceId;
                  return (
                    <li key={ws.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveWorkspace(ws.id);
                          setWsOpen(false);
                        }}
                        className={cn(
                          'flex w-full items-center justify-between rounded-sm px-2 py-1.5 text-start text-xs hover:bg-overlay-hover',
                          selected && 'bg-brand-subtle font-medium text-brand-text',
                        )}
                      >
                        <span className="truncate">{ws.name}</span>
                        {selected ? <Check className="h-3.5 w-3.5 shrink-0" /> : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
              <div className="flex items-center gap-1.5 border-t border-border-subtle pt-2">
                <Input
                  size="sm"
                  placeholder="New workspace..."
                  value={newWsName}
                  onChange={(e) => {
                    setNewWsName(e.target.value);
                  }}
                />
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={!newWsName.trim()}
                  onClick={() => {
                    const name = newWsName.trim();
                    if (!name) return;
                    addWorkspace({
                      id: `ws-${Date.now()}`,
                      name,
                      slug: name.toLowerCase().replace(/\s+/g, '-'),
                      plan: 'pro',
                    });
                    setNewWsName('');
                    setWsOpen(false);
                  }}
                  leftIcon={<Plus className="h-3.5 w-3.5" />}
                >
                  Add
                </Button>
              </div>
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>

        {!rail ? (
          /* Collapse button: 28×28, icon 16px, 4px gap from switcher button */
          <Tooltip content="Collapse sidebar" shortcut="[">
            <button
              type="button"
              aria-label="Collapse sidebar"
              onClick={toggleSidebar}
              className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-lg text-text-3 hover:bg-overlay-hover hover:text-text lg:inline-flex"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          </Tooltip>
        ) : null}
      </div>

      {/* Navigation Sections — px-3 py-4, sections spaced with mt-6 (24px) after first */}
      <nav
        ref={navRef}
        aria-label="Sidebar"
        className="flex-1 overflow-y-auto px-3 py-4"
      >
        {filteredSections.map((section, idx) => (
          <div key={section.id} className={idx === 0 ? 'mb-1' : 'mt-6 mb-1'}>
            {!rail ? (
              /* Section label: 11px, semibold, uppercase, tracking 0.06em, pl-3 pb-2 */
              <p className="pl-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-text-3">
                {section.label}
              </p>
            ) : null}

            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const isActive =
                  location.pathname === item.to ||
                  (item.to !== '/' && location.pathname.startsWith(`${item.to}/`));
                const hasChildren = Boolean(item.children && item.children.length > 0);
                const groupExpanded = expandedGroups.has(item.id) || isActive;

                const linkEl = (
                  <NavLink
                    to={item.to}
                    onClick={() => {
                      onNavigate?.();
                    }}
                    onMouseEnter={() => {
                      schedulePrefetch(item.to);
                    }}
                    onFocus={() => {
                      schedulePrefetch(item.to);
                    }}
                    className={cn(
                      /* h-9=36px, px-3=12px, gap-3=12px, rounded-lg=8px per spec */
                      'group relative flex h-9 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors duration-fast',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]',
                      rail && 'justify-center px-0',
                      isActive
                        ? 'bg-brand-subtle text-brand-text font-semibold'
                        : 'text-text-2 hover:bg-overlay-hover hover:text-text',
                    )}
                  >
                    {isActive ? (
                      /* Active bar: 3px wide on the left, inset 8px top/bottom */
                      <m.span
                        layoutId={`sidebar-active-${indicatorId}`}
                        transition={SPRING.layout}
                        aria-hidden="true"
                        className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full bg-brand"
                      />
                    ) : null}

                    {/* Icon: 18px per spec; force SVG to 18px */}
                    <span
                      aria-hidden="true"
                      className={cn(
                        'inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center [&_svg]:h-[18px] [&_svg]:w-[18px]',
                        isActive ? 'text-brand' : 'text-text-3 group-hover:text-text-2',
                      )}
                    >
                      {item.icon}
                    </span>

                    {!rail ? (
                      <>
                        {/* Label: 14px medium lh-20px */}
                        <span className="min-w-0 flex-1 truncate text-sm leading-5">{item.label}</span>
                        {item.badge !== undefined ? (
                          /* Badge: h-5 min-w-5 text-[11px] right-aligned */
                          <Badge tone="neutral" size="sm">
                            {item.badge}
                          </Badge>
                        ) : null}
                      </>
                    ) : null}
                  </NavLink>
                );

                return (
                  <li key={item.id}>
                    <div className="flex items-center gap-1">
                      <div className="min-w-0 flex-1">
                        {rail ? (
                          <Tooltip content={item.label} shortcut={item.shortcut} side="right">
                            {linkEl}
                          </Tooltip>
                        ) : (
                          linkEl
                        )}
                      </div>

                      {!rail && hasChildren ? (
                        <button
                          type="button"
                          data-nav-item="true"
                          aria-label={`Toggle ${item.label} submenu`}
                          aria-expanded={groupExpanded}
                          onClick={() => {
                            setExpandedGroups((prev) => {
                              const next = new Set(prev);
                              if (next.has(item.id)) next.delete(item.id);
                              else next.add(item.id);
                              return next;
                            });
                          }}
                          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-sm text-text-3 hover:bg-overlay-hover hover:text-text"
                        >
                          <ChevronDown
                            className={cn(
                              'h-3.5 w-3.5 transition-transform duration-fast',
                              groupExpanded && 'rotate-180',
                            )}
                          />
                        </button>
                      ) : null}
                    </div>

                    {!rail && hasChildren && groupExpanded && item.children ? (
                      <ul className="mt-1 space-y-0.5 border-s border-border ms-4 ps-3">
                        {item.children
                          .filter((sub) => !sub.permission || can(sub.permission))
                          .map((sub) => (
                            <li key={sub.id}>
                              <NavLink
                                to={sub.to}
                                onClick={onNavigate}
                                className={({ isActive: subActive }) =>
                                  cn(
                                    'flex h-8 items-center justify-between rounded-md px-2.5 text-xs transition-colors',
                                    subActive
                                      ? 'bg-surface-2 font-semibold text-text'
                                      : 'text-text-3 hover:bg-overlay-hover hover:text-text',
                                  )
                                }
                              >
                                <span className="truncate">{sub.label}</span>
                                {sub.badge !== undefined ? (
                                  <Badge tone="neutral" size="sm">
                                    {sub.badge}
                                  </Badge>
                                ) : null}
                              </NavLink>
                            </li>
                          ))}
                      </ul>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Pinned Footer: Status + User Profile */}
      <div className="shrink-0 space-y-2 border-t border-border px-3 py-3 bg-surface">
        {!rail ? (
          /* Capacity Sync: py-2 px-3, 12px text, green dot, value right-aligned */
          <div className="flex items-center justify-between rounded-lg px-3 py-2 text-xs text-text-2">
            <span className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              <span className="text-xs font-medium text-text-2">Capacity Sync</span>
            </span>
            <span className="font-mono text-xs font-semibold text-emerald-600 dark:text-emerald-400">99.99%</span>
          </div>
        ) : null}

        {rail ? (
          <Tooltip content="Expand sidebar" shortcut="[" side="right">
            <button
              type="button"
              aria-label="Expand sidebar"
              onClick={toggleSidebar}
              className="hidden h-10 w-full items-center justify-center rounded-md text-text-3 hover:bg-overlay-hover hover:text-text lg:flex"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          </Tooltip>
        ) : null}

        {/* User row: p-2 gap-3, avatar 32×32, name 14px medium, email 12px muted, hover rounded-lg */}
        <div
          className={cn(
            'flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-overlay-hover',
            rail && 'justify-center px-0',
          )}
        >
          <Avatar name={user?.name ?? 'Guest'} src={user?.avatarUrl} size="sm" presence="online" />
          {!rail ? (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium leading-5 text-text">{user?.name ?? 'Guest'}</p>
              <p className="truncate text-xs leading-4 text-text-3">
                {user?.title ?? user?.email ?? 'Not signed in'}
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function Sidebar({ sections, onPrefetchRoute, className }: SidebarProps) {
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const isXl = useMediaQuery('(min-width: 1280px)');
  const collapsed = useUiStore((s) => s.sidebarCollapsed);
  const mobileOpen = useUiStore((s) => s.mobileSidebarOpen);
  const setMobileOpen = useUiStore((s) => s.setMobileSidebarOpen);
  const location = useLocation();

  // Close mobile drawer automatically on route changes
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, setMobileOpen]);

  // Default: expanded at xl+, rail at lg, drawer below lg
  const isRail = isDesktop ? (isXl ? collapsed : !collapsed ? true : false) : false;

  if (!isDesktop) {
    return (
      <Drawer
        open={mobileOpen}
        onOpenChange={setMobileOpen}
        side="left"
        size="sm"
        title="Navigation"
      >
        <div className="-mx-5 -my-4 h-[calc(100dvh-73px)]">
          <SidebarBody
            sections={sections}
            rail={false}
            onNavigate={() => {
              setMobileOpen(false);
            }}
            onPrefetchRoute={onPrefetchRoute}
          />
        </div>
      </Drawer>
    );
  }

  return (
    <aside
      style={{ width: isRail ? 'var(--sidebar-rail-width)' : 'var(--sidebar-width)' }}
      className={cn(
        'no-print hidden h-dvh shrink-0 border-e border-border bg-surface transition-[width] duration-[240ms] ease-out lg:block',
        className,
      )}
    >
      <SidebarBody sections={sections} rail={isRail} onPrefetchRoute={onPrefetchRoute} />
    </aside>
  );
}
