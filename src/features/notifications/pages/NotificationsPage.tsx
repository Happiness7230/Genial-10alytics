import { Bell, CheckCheck } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { SegmentedControl } from '@/components/ui/ToggleGroup';
import { useI18n } from '@/hooks/useI18n';
import { cn } from '@/lib/cn';
import { useUiStore } from '@/lib/ui-store';

export function NotificationsPage() {
  const navigate = useNavigate();
  const { formatDate } = useI18n();
  const notifications = useUiStore((s) => s.notifications);
  const markRead = useUiStore((s) => s.markNotificationRead);
  const markAllRead = useUiStore((s) => s.markAllNotificationsRead);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const visible =
    filter === 'unread' ? notifications.filter((item) => !item.read) : notifications;
  const unreadCount = notifications.filter((item) => !item.read).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications Center"
        description="System alerts, security digests, and workflow mentions."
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
          <SegmentedControl
            ariaLabel="Filter notifications"
            value={filter}
            onValueChange={setFilter}
            options={[
              { value: 'all', label: `All (${notifications.length})` },
              { value: 'unread', label: `Unread (${unreadCount})` },
            ]}
          />
        }
      />

      {visible.length === 0 ? (
        <EmptyState
          variant="no-results"
          title="All caught up"
          description="No unread notifications remain in your queue."
        />
      ) : (
        <Card padding="none">
          <ul className="divide-y divide-border-subtle">
            {visible.map((item) => (
              <li
                key={item.id}
                className={cn(
                  'flex flex-wrap items-center justify-between gap-3 px-5 py-4',
                  !item.read && 'bg-brand-subtle/30',
                )}
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-2 text-brand-text">
                    <Bell className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-text">{item.title}</span>
                      {!item.read ? <Badge tone="brand" size="sm">Unread</Badge> : null}
                    </div>
                    <p className="mt-0.5 text-xs text-text-2">{item.description}</p>
                    <p className="mt-1 text-caption text-text-3">
                      {formatDate(item.createdAt, { dateStyle: 'medium', timeStyle: 'short' })}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {!item.read ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        markRead(item.id);
                      }}
                    >
                      Mark read
                    </Button>
                  ) : null}
                  {item.href ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        markRead(item.id);
                        void navigate(item.href ?? '/dashboard');
                      }}
                    >
                      Open
                    </Button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
