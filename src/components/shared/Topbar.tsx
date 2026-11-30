import * as Popover from '@radix-ui/react-popover';
import {
  Bell,
  Globe,
  HelpCircle,
  Keyboard,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  User,
} from 'lucide-react';
import { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Breadcrumbs, type BreadcrumbItem } from '@/components/ui/Breadcrumbs';
import { IconButton } from '@/components/ui/IconButton';
import { Kbd } from '@/components/ui/Kbd';
import { Tabs } from '@/components/ui/Tabs';
import { Tooltip } from '@/components/ui/Tooltip';
import { useAuth } from '@/hooks/useAuth';
import { I18nContext } from '@/hooks/useI18n';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/cn';
import { LOCALE_OPTIONS } from '@/lib/i18n';
import { useUiStore } from '@/lib/ui-store';

export interface TopbarProps {
  breadcrumbs?: readonly BreadcrumbItem[] | undefined;
  title?: string | undefined;
  scrolled?: boolean | undefined;
  className?: string | undefined;
}

export function Topbar({
  breadcrumbs,
  title,
  scrolled = false,
  className,
}: TopbarProps) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();
  const i18n = useContext(I18nContext);
  const setMobileSidebarOpen = useUiStore((s) => s.setMobileSidebarOpen);
  const setCommandPaletteOpen = useUiStore((s) => s.setCommandPaletteOpen);
  const setShortcutsModalOpen = useUiStore((s) => s.setShortcutsModalOpen);
  const notifications = useUiStore((s) => s.notifications);
  const markAllRead = useUiStore((s) => s.markAllNotificationsRead);
  const markRead = useUiStore((s) => s.markNotificationRead);

  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const renderNotificationList = (onlyUnread: boolean) => {
    const items = onlyUnread ? notifications.filter((n) => !n.read) : notifications;
    if (items.length === 0) {
      return (
        <p className="py-6 text-center text-xs text-text-3">
          {onlyUnread ? 'All caught up.' : 'No notifications yet.'}
        </p>
      );
    }

    return (
      <ul className="max-h-72 divide-y divide-border-subtle overflow-y-auto">
        {items.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => {
                markRead(item.id);
                if (item.href) void navigate(item.href);
              }}
              className={cn(
                'flex w-full items-start gap-2.5 rounded-sm px-2 py-2.5 text-start hover:bg-overlay-hover',
                !item.read && 'bg-brand-subtle/40',
              )}
            >
              <span
                className={cn(
                  'mt-1.5 h-2 w-2 shrink-0 rounded-full',
                  item.read ? 'bg-transparent' : 'bg-brand',
                )}
                aria-hidden="true"
              />
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-medium text-text">{item.title}</span>
                <span className="mt-0.5 block text-caption text-text-2">{item.description}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <header
      data-topbar="true"
      className={cn(
        'surface-glass no-print sticky top-0 z-20 flex h-topbar shrink-0 items-center justify-between gap-3 px-6 lg:px-8 transition-[border-color] duration-fast',
        scrolled ? 'border-b border-border' : 'border-b border-transparent',
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        <IconButton
          aria-label="Open navigation menu"
          variant="ghost"
          size="sm"
          onClick={() => {
            setMobileSidebarOpen(true);
          }}
          className="lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </IconButton>

        {breadcrumbs && breadcrumbs.length > 0 ? (
          <Breadcrumbs items={breadcrumbs} />
        ) : title ? (
          <span className="truncate text-sm font-semibold text-text">{title}</span>
        ) : null}
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        {/* Desktop search trigger pill / Mobile icon */}
        <button
          type="button"
          onClick={() => {
            setCommandPaletteOpen(true);
          }}
          aria-label="Open command palette"
          className="hidden h-8 w-56 items-center justify-between gap-2 rounded-md border border-border bg-surface-2/80 px-2.5 text-xs text-text-3 transition-colors hover:border-border-strong hover:text-text md:inline-flex"
        >
          <span className="inline-flex items-center gap-1.5">
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Search or jump to...</span>
          </span>
          <Kbd>⌘K</Kbd>
        </button>

        <IconButton
          aria-label="Search commands"
          variant="ghost"
          size="sm"
          onClick={() => {
            setCommandPaletteOpen(true);
          }}
          className="md:hidden"
        >
          <Search className="h-4 w-4" />
        </IconButton>

        {/* Notifications bell */}
        <Popover.Root>
          <Tooltip content="Notifications">
            <Popover.Trigger asChild>
              <IconButton
                aria-label={
                  unreadCount > 0 ? `Notifications (${unreadCount} unread)` : 'Notifications'
                }
                variant="ghost"
                size="sm"
                className="relative"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 ? (
                  <span
                    aria-hidden="true"
                    className="absolute end-1.5 top-1.5 h-2 w-2 rounded-full bg-brand ring-2 ring-surface"
                  />
                ) : null}
              </IconButton>
            </Popover.Trigger>
          </Tooltip>
          <Popover.Portal>
            <Popover.Content
              align="end"
              sideOffset={8}
              className="z-50 w-80 rounded-xl border border-border bg-surface p-3 shadow-e4"
            >
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-text">Notifications</span>
                  {unreadCount > 0 ? <Badge tone="brand">{unreadCount}</Badge> : null}
                </div>
                {unreadCount > 0 ? (
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="text-xs font-medium text-brand-text hover:underline"
                  >
                    Mark all read
                  </button>
                ) : null}
              </div>

              <Tabs
                collapseBelowSm={false}
                items={[
                  { value: 'all', label: 'All', content: renderNotificationList(false) },
                  { value: 'unread', label: 'Unread', content: renderNotificationList(true) },
                ]}
              />

              <div className="mt-2 border-t border-border-subtle pt-2 text-center">
                <button
                  type="button"
                  onClick={() => {
                    void navigate('/notifications');
                  }}
                  className="text-xs font-medium text-brand-text hover:underline"
                >
                  Open Notifications Center
                </button>
              </div>
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>

        {i18n ? (
          <Tooltip
            content={`Language: ${LOCALE_OPTIONS.find((l) => l.code === i18n.locale)?.nativeLabel ?? i18n.locale}`}
          >
            <button
              type="button"
              aria-label="Cycle language"
              onClick={() => {
                const order = LOCALE_OPTIONS.map((l) => l.code);
                const next = order[(order.indexOf(i18n.locale) + 1) % order.length] ?? 'en';
                i18n.setLocale(next);
              }}
              className="inline-flex h-8 items-center gap-1 rounded-md px-2 font-mono text-xs font-medium uppercase text-text-2 hover:bg-overlay-hover hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]"
            >
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{i18n.locale}</span>
            </button>
          </Tooltip>
        ) : null}

        <Tooltip content="Keyboard shortcuts" shortcut="?">
          <IconButton
            aria-label="Keyboard shortcuts"
            variant="ghost"
            size="sm"
            onClick={() => {
              setShortcutsModalOpen(true);
            }}
          >
            <HelpCircle className="h-4 w-4" />
          </IconButton>
        </Tooltip>

        <Tooltip content={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} theme`}>
          <IconButton
            aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} theme`}
            variant="ghost"
            size="sm"
            onClick={toggleTheme}
          >
            {resolvedTheme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </IconButton>
        </Tooltip>

        {/* User Menu */}
        <Popover.Root open={userMenuOpen} onOpenChange={setUserMenuOpen}>
          <Popover.Trigger asChild>
            <button
              type="button"
              aria-label="Open account menu"
              className="ms-1 inline-flex items-center gap-2 rounded-full p-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]"
            >
              <Avatar name={user?.name ?? 'User'} src={user?.avatarUrl} size="sm" />
            </button>
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Content
              align="end"
              sideOffset={8}
              className="z-50 w-56 rounded-xl border border-border bg-surface p-1.5 shadow-e4"
            >
              <div className="border-b border-border-subtle px-2.5 py-2">
                <p className="truncate text-xs font-semibold text-text">{user?.name ?? 'Guest'}</p>
                <p className="truncate text-caption text-text-3">{user?.email ?? ''}</p>
              </div>
              <div className="py-1">
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen(false);
                    void navigate('/settings/profile');
                  }}
                  className="flex w-full items-center gap-2 rounded-sm px-2.5 py-1.5 text-start text-xs text-text hover:bg-overlay-hover"
                >
                  <User className="h-3.5 w-3.5 text-text-3" />
                  <span>Profile</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen(false);
                    void navigate('/settings');
                  }}
                  className="flex w-full items-center gap-2 rounded-sm px-2.5 py-1.5 text-start text-xs text-text hover:bg-overlay-hover"
                >
                  <Settings className="h-3.5 w-3.5 text-text-3" />
                  <span>Settings</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen(false);
                    setShortcutsModalOpen(true);
                  }}
                  className="flex w-full items-center gap-2 rounded-sm px-2.5 py-1.5 text-start text-xs text-text hover:bg-overlay-hover"
                >
                  <Keyboard className="h-3.5 w-3.5 text-text-3" />
                  <span>Keyboard shortcuts</span>
                </button>
              </div>
              <div className="border-t border-border-subtle pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen(false);
                    void logout();
                  }}
                  className="flex w-full items-center gap-2 rounded-sm px-2.5 py-1.5 text-start text-xs text-danger-text hover:bg-danger-subtle"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign out</span>
                </button>
              </div>
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>
      </div>
    </header>
  );
}
