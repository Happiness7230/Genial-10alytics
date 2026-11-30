import {
  Activity,
  Bell,
  CheckCheck,
  Clock,
  ExternalLink,
  Keyboard,
  Layers,
  Settings2,
  ShieldAlert,
  SlidersHorizontal,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { IconButton } from '@/components/ui/IconButton';
import { Kbd } from '@/components/ui/Kbd';
import { SearchInput } from '@/components/ui/SearchInput';
import { Switch } from '@/components/ui/Switch';
import { SegmentedControl } from '@/components/ui/ToggleGroup';
import { Tooltip } from '@/components/ui/Tooltip';
import { useI18n } from '@/hooks/useI18n';
import { cn } from '@/lib/cn';
import { useUiStore, type NotificationItem } from '@/lib/ui-store';

type CategoryFilter = 'all' | 'security' | 'system' | 'analytics' | 'workflow';

export function NotificationsPage() {
  const navigate = useNavigate();
  const { formatDate } = useI18n();
  const notifications = useUiStore((s) => s.notifications);
  const markRead = useUiStore((s) => s.markNotificationRead);
  const markUnread = useUiStore((s) => s.markNotificationUnread);
  const markAllRead = useUiStore((s) => s.markAllNotificationsRead);
  const deleteNotification = useUiStore((s) => s.deleteNotification);

  const [statusFilter, setStatusFilter] = useState<'all' | 'unread'>('all');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Preference mock state for the sidebar settings
  const [desktopAlerts, setDesktopAlerts] = useState(true);
  const [emailDigest, setEmailDigest] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(false);

  const unreadCount = notifications.filter((item) => !item.read).length;
  const securityCount = notifications.filter(
    (item) => item.category === 'security' || item.title.toLowerCase().includes('security') || item.title.toLowerCase().includes('key'),
  ).length;

  const filteredNotifications = useMemo(() => {
    return notifications.filter((item) => {
      // Status filter
      if (statusFilter === 'unread' && item.read) return false;

      // Category filter
      if (categoryFilter !== 'all') {
        const itemCategory = item.category ?? inferCategory(item);
        if (itemCategory !== categoryFilter) return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.trim().toLowerCase();
        const matchesTitle = item.title.toLowerCase().includes(query);
        const matchesDesc = item.description.toLowerCase().includes(query);
        if (!matchesTitle && !matchesDesc) return false;
      }

      return true;
    });
  }, [notifications, statusFilter, categoryFilter, searchQuery]);

  const getCategoryDetails = (item: NotificationItem) => {
    const cat = item.category ?? inferCategory(item);
    switch (cat) {
      case 'security':
        return {
          label: 'Security',
          icon: <ShieldAlert className="h-4 w-4" />,
          badgeTone: 'warning' as const,
          iconClass: 'bg-amber-500/10 text-amber-500 dark:bg-amber-500/15 dark:text-amber-400 border border-amber-500/20',
        };
      case 'system':
        return {
          label: 'System',
          icon: <Activity className="h-4 w-4" />,
          badgeTone: 'info' as const,
          iconClass: 'bg-sky-500/10 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400 border border-sky-500/20',
        };
      case 'analytics':
        return {
          label: 'Analytics',
          icon: <TrendingUp className="h-4 w-4" />,
          badgeTone: 'brand' as const,
          iconClass: 'bg-brand/10 text-brand-text dark:bg-brand/15 dark:text-brand-text border border-brand/20',
        };
      case 'workflow':
        return {
          label: 'Workflow',
          icon: <Layers className="h-4 w-4" />,
          badgeTone: 'success' as const,
          iconClass: 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400 border border-emerald-500/20',
        };
      default:
        return {
          label: 'Notice',
          icon: <Bell className="h-4 w-4" />,
          badgeTone: 'neutral' as const,
          iconClass: 'bg-surface-2 text-text-2 border border-border-subtle',
        };
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Title, Description, and Unread Filter Tabs */}
      <PageHeader
        title="Notifications Center"
        description="System alerts, security digests, telemetry benchmarks, and team workflow updates."
        secondaryActions={
          unreadCount > 0
            ? [
                {
                  id: 'mark-all',
                  label: 'Mark all read',
                  icon: <CheckCheck className="h-3.5 w-3.5" />,
                  onClick: markAllRead,
                },
              ]
            : undefined
        }
        tabs={
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <SegmentedControl
              ariaLabel="Filter notifications"
              value={statusFilter}
              onValueChange={setStatusFilter}
              options={[
                { value: 'all', label: `All (${notifications.length})` },
                { value: 'unread', label: `Unread (${unreadCount})` },
              ]}
            />

            <div className="flex items-center gap-2">
              <span className="text-caption text-text-3">
                Showing {filteredNotifications.length} of {notifications.length} notifications
              </span>
            </div>
          </div>
        }
      />

      {/* Main Grid: Feed on the left, Contextual Sidebar on the right */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Left Column: Notification Feed */}
        <section className="space-y-4 lg:col-span-8">
          {/* Search and Category Pill Toolbar */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-border/70 bg-surface/80 p-2.5 backdrop-blur-sm shadow-sm">
            <div className="w-full sm:max-w-xs">
              <SearchInput
                placeholder="Search notifications..."
                value={searchQuery}
                onImmediateChange={setSearchQuery}
                shortcutHint="/"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'security', label: 'Security' },
                  { id: 'system', label: 'System' },
                  { id: 'analytics', label: 'Analytics' },
                  { id: 'workflow', label: 'Workflow' },
                ] as const
              ).map((cat) => {
                const isActive = categoryFilter === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryFilter(cat.id)}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors',
                      isActive
                        ? 'bg-brand text-brand-foreground shadow-sm'
                        : 'bg-surface-2/70 text-text-2 hover:bg-surface-3 hover:text-text',
                    )}
                  >
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Notifications List */}
          {filteredNotifications.length === 0 ? (
            <Card padding="lg" className="border-border/70 shadow-sm">
              <EmptyState
                variant="no-results"
                title={
                  statusFilter === 'unread'
                    ? 'All caught up'
                    : searchQuery || categoryFilter !== 'all'
                      ? 'No matching notifications'
                      : 'No notifications'
                }
                description={
                  statusFilter === 'unread'
                    ? 'No unread notifications remain in your queue. Great job staying on top of alerts!'
                    : 'Try clearing your search terms or selecting a different category filter.'
                }
                primaryAction={
                  searchQuery || categoryFilter !== 'all' || statusFilter !== 'all'
                    ? {
                        label: 'Reset all filters',
                        onClick: () => {
                          setStatusFilter('all');
                          setCategoryFilter('all');
                          setSearchQuery('');
                        },
                      }
                    : undefined
                }
              />
            </Card>
          ) : (
            <div className="space-y-3">
              {filteredNotifications.map((item) => {
                const details = getCategoryDetails(item);
                return (
                  <article
                    key={item.id}
                    className={cn(
                      'group relative rounded-xl border p-4 sm:p-5 transition-all duration-fast shadow-sm',
                      item.read
                        ? 'border-border/60 bg-surface hover:border-border hover:bg-surface-2/30'
                        : 'border-brand/35 bg-brand-subtle/15 hover:border-brand/50 hover:bg-brand-subtle/25',
                    )}
                  >
                    {/* Unread Accent Indicator */}
                    {!item.read && (
                      <span
                        aria-hidden="true"
                        className="absolute start-0 top-3 bottom-3 w-1 rounded-full bg-brand"
                      />
                    )}

                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      {/* Left: Icon & Notification Info */}
                      <div className="flex min-w-0 items-start gap-3.5">
                        <div
                          className={cn(
                            'mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-fast group-hover:scale-105',
                            details.iconClass,
                          )}
                        >
                          {details.icon}
                        </div>

                        <div className="min-w-0 flex-1 space-y-1">
                          {/* Category Badge, Timestamp, & Unread Indicator */}
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge tone={details.badgeTone} size="sm">
                              {details.label}
                            </Badge>

                            {!item.read ? (
                              <Badge tone="brand" size="sm">
                                Unread
                              </Badge>
                            ) : null}

                            <span className="flex items-center gap-1 text-caption text-text-3">
                              <Clock className="h-3 w-3" aria-hidden="true" />
                              {formatDate(item.createdAt, {
                                dateStyle: 'medium',
                                timeStyle: 'short',
                              })}
                            </span>
                          </div>

                          {/* Notification Title */}
                          <h2 className="text-sm font-semibold tracking-tight text-text">
                            {item.title}
                          </h2>

                          {/* Notification Description */}
                          <p className="text-xs leading-relaxed text-text-2 sm:max-w-xl">
                            {item.description}
                          </p>
                        </div>
                      </div>

                      {/* Right: Actions Cluster */}
                      <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                        {!item.read ? (
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => markRead(item.id)}
                            className="hover:bg-overlay-hover text-xs"
                          >
                            Mark read
                          </Button>
                        ) : (
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => markUnread(item.id)}
                            className="text-xs text-text-3 hover:text-text hover:bg-overlay-hover"
                          >
                            Mark unread
                          </Button>
                        )}

                        {item.href ? (
                          <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            onClick={() => {
                              markRead(item.id);
                              void navigate(item.href ?? '/dashboard');
                            }}
                            rightIcon={<ExternalLink className="h-3 w-3" />}
                            className="text-xs font-medium"
                          >
                            Open
                          </Button>
                        ) : null}

                        <Tooltip content="Dismiss notification">
                          <IconButton
                            aria-label="Dismiss notification"
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteNotification(item.id)}
                            className="text-text-3 hover:text-danger-text hover:bg-danger-subtle/40"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </IconButton>
                        </Tooltip>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Right Column: Contextual Overview & Controls Sidebar */}
        <aside className="space-y-4 lg:col-span-4">
          {/* Summary Metric Card */}
          <Card padding="md" className="border-border/70 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-border-subtle pb-3">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-subtle text-brand-text">
                  <Activity className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-text-2">
                    Overview
                  </h3>
                  <p className="text-caption text-text-3">Activity & Alert Status</p>
                </div>
              </div>
              {unreadCount > 0 ? (
                <Badge tone="brand" size="sm">
                  {unreadCount} pending
                </Badge>
              ) : (
                <Badge tone="success" size="sm">
                  All clear
                </Badge>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-border-subtle bg-surface-2/60 p-3">
                <p className="text-caption text-text-3">Unread</p>
                <p className="mt-1 text-xl font-bold tracking-tight text-text">
                  {unreadCount}
                </p>
              </div>
              <div className="rounded-xl border border-border-subtle bg-surface-2/60 p-3">
                <p className="text-caption text-text-3">Total Alerts</p>
                <p className="mt-1 text-xl font-bold tracking-tight text-text">
                  {notifications.length}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-border-subtle bg-surface-2/40 p-3 text-xs text-text-2 space-y-1">
              <div className="flex items-center justify-between">
                <span>Security alerts</span>
                <span className="font-semibold text-text">{securityCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>System status</span>
                <span className="font-medium text-success-text">99.99% operational</span>
              </div>
            </div>
          </Card>

          {/* Quick Category Filters Card */}
          <Card padding="md" className="border-border/70 shadow-sm space-y-3">
            <div className="flex items-center justify-between border-b border-border-subtle pb-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-text-2">
                Channels
              </h3>
              <SlidersHorizontal className="h-3.5 w-3.5 text-text-3" />
            </div>

            <div className="space-y-1">
              {(
                [
                  {
                    id: 'all',
                    label: 'All Notifications',
                    count: notifications.length,
                    icon: <Bell className="h-3.5 w-3.5" />,
                  },
                  {
                    id: 'security',
                    label: 'Security & Auth',
                    count: notifications.filter((n) => (n.category ?? inferCategory(n)) === 'security').length,
                    icon: <ShieldAlert className="h-3.5 w-3.5" />,
                  },
                  {
                    id: 'system',
                    label: 'System & Health',
                    count: notifications.filter((n) => (n.category ?? inferCategory(n)) === 'system').length,
                    icon: <Activity className="h-3.5 w-3.5" />,
                  },
                  {
                    id: 'analytics',
                    label: 'Analytics & Reports',
                    count: notifications.filter((n) => (n.category ?? inferCategory(n)) === 'analytics').length,
                    icon: <TrendingUp className="h-3.5 w-3.5" />,
                  },
                  {
                    id: 'workflow',
                    label: 'Workflow Levers',
                    count: notifications.filter((n) => (n.category ?? inferCategory(n)) === 'workflow').length,
                    icon: <Layers className="h-3.5 w-3.5" />,
                  },
                ] as const
              ).map((chan) => {
                const isSelected = categoryFilter === chan.id;
                return (
                  <button
                    key={chan.id}
                    type="button"
                    onClick={() => setCategoryFilter(chan.id)}
                    className={cn(
                      'flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-start text-xs font-medium transition-colors',
                      isSelected
                        ? 'bg-brand-subtle text-brand-text font-semibold'
                        : 'text-text-2 hover:bg-surface-2 hover:text-text',
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <span className={isSelected ? 'text-brand-text' : 'text-text-3'}>
                        {chan.icon}
                      </span>
                      <span>{chan.label}</span>
                    </span>
                    <span
                      className={cn(
                        'rounded-full px-2 py-0.5 text-caption font-semibold',
                        isSelected ? 'bg-brand/20 text-brand-text' : 'bg-surface-3 text-text-3',
                      )}
                    >
                      {chan.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </Card>

          {/* Notification Delivery Preferences Card */}
          <Card padding="md" className="border-border/70 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-border-subtle pb-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-text-2">
                Quick Preferences
              </h3>
              <Settings2 className="h-3.5 w-3.5 text-text-3" />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-text">Desktop Banners</p>
                  <p className="text-caption text-text-3">Instant toast alerts</p>
                </div>
                <Switch
                  checked={desktopAlerts}
                  onCheckedChange={setDesktopAlerts}
                  aria-label="Toggle desktop alerts"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-text">Email Digests</p>
                  <p className="text-caption text-text-3">Weekly rollups</p>
                </div>
                <Switch
                  checked={emailDigest}
                  onCheckedChange={setEmailDigest}
                  aria-label="Toggle email digests"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-text">Sound Cues</p>
                  <p className="text-caption text-text-3">Auditory feedback</p>
                </div>
                <Switch
                  checked={soundEnabled}
                  onCheckedChange={setSoundEnabled}
                  aria-label="Toggle sound cues"
                />
              </div>
            </div>

            <div className="border-t border-border-subtle pt-3 text-center">
              <button
                type="button"
                onClick={() => void navigate('/settings')}
                className="text-xs font-medium text-brand-text hover:underline"
              >
                Manage all notification rules →
              </button>
            </div>
          </Card>

          {/* Quick Keyboard Shortcuts Hint */}
          <Card padding="sm" className="border-border/60 bg-surface-2/40 text-xs text-text-3 space-y-2">
            <div className="flex items-center gap-1.5 font-medium text-text-2">
              <Keyboard className="h-3.5 w-3.5" />
              <span>Keyboard Shortcuts</span>
            </div>
            <div className="flex items-center justify-between text-caption">
              <span>Filter search</span>
              <Kbd>/</Kbd>
            </div>
            <div className="flex items-center justify-between text-caption">
              <span>Command palette</span>
              <Kbd>⌘K</Kbd>
            </div>
            <div className="flex items-center justify-between text-caption">
              <span>Sidebar toggle</span>
              <Kbd>[</Kbd>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}

function inferCategory(item: NotificationItem): CategoryFilter {
  const text = `${item.title} ${item.description}`.toLowerCase();
  if (text.includes('key') || text.includes('security') || text.includes('secret') || text.includes('audit')) {
    return 'security';
  }
  if (text.includes('recovery') || text.includes('system') || text.includes('health') || text.includes('uptime')) {
    return 'system';
  }
  if (text.includes('digest') || text.includes('report') || text.includes('analytics') || text.includes('telemetry') || text.includes('benchmark')) {
    return 'analytics';
  }
  if (text.includes('workflow') || text.includes('deploy') || text.includes('pipeline') || text.includes('lever')) {
    return 'workflow';
  }
  return 'system';
}
