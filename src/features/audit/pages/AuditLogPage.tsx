import { Download, Eye, ShieldAlert } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Drawer } from '@/components/ui/Drawer';
import { JSONViewer } from '@/components/ui/JSONViewer';
import { SearchInput } from '@/components/ui/SearchInput';
import { Select } from '@/components/ui/Select';
import { useI18n } from '@/hooks/useI18n';
import { escapeCsvCell } from '@/lib/security';

interface AuditEvent {
  id: string;
  actor: string;
  action: string;
  resource: string;
  status: 'allowed' | 'blocked';
  ip: string;
  timestamp: string;
  metadata: Record<string, unknown>;
}

const AUDIT_EVENTS: readonly AuditEvent[] = [
  {
    id: 'aud-101',
    actor: 'ada@genial.example.com',
    action: 'api_key.created',
    resource: 'key:Production CI/CD',
    status: 'allowed',
    ip: '198.51.100.14',
    timestamp: '2026-11-28T07:12:00Z',
    metadata: {
      scopes: ['users:read', 'webhooks:write'],
      token: 'gnl_live_should_be_redacted',
      userAgent: 'Mozilla/5.0',
    },
  },
  {
    id: 'aud-102',
    actor: 'ken@genial.example.com',
    action: 'billing.plan_update',
    resource: 'workspace:ws-genial',
    status: 'blocked',
    ip: '203.0.113.42',
    timestamp: '2026-11-28T06:44:00Z',
    metadata: {
      reason: 'Insufficient role (viewer)',
      requiredPermission: 'billing:manage',
    },
  },
  {
    id: 'aud-103',
    actor: 'grace@genial.example.com',
    action: 'member.role_changed',
    resource: 'user:barbara@genial.example.com',
    status: 'allowed',
    ip: '192.0.2.88',
    timestamp: '2026-11-27T18:22:00Z',
    metadata: {
      previousRole: 'viewer',
      newRole: 'member',
    },
  },
];

export function AuditLogPage() {
  const { formatDate } = useI18n();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'allowed' | 'blocked'>('all');
  const [selectedEvent, setSelectedEvent] = useState<AuditEvent | null>(null);

  const filtered = useMemo(() => {
    const clean = query.trim().toLowerCase();
    return AUDIT_EVENTS.filter((ev) => {
      if (statusFilter !== 'all' && ev.status !== statusFilter) return false;
      if (!clean) return true;
      return `${ev.actor} ${ev.action} ${ev.resource} ${ev.ip}`.toLowerCase().includes(clean);
    });
  }, [query, statusFilter]);

  const exportCsv = () => {
    const headers = ['id', 'timestamp', 'actor', 'action', 'resource', 'status', 'ip'];
    const lines = [
      headers.map(escapeCsvCell).join(','),
      ...filtered.map((ev) =>
        [ev.id, ev.timestamp, ev.actor, ev.action, ev.resource, ev.status, ev.ip]
          .map(escapeCsvCell)
          .join(','),
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'audit-log.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit Log"
        description="Immutable security and governance trail across workspace mutations."
        primaryAction={{
          label: 'Export CSV',
          icon: <Download className="h-3.5 w-3.5" />,
          onClick: exportCsv,
        }}
      />

      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="w-full sm:w-72">
            <SearchInput
              placeholder="Search actor, action, resource..."
              value={query}
              onImmediateChange={setQuery}
            />
          </div>
          <div className="w-40">
            <Select
              size="sm"
              aria-label="Filter by outcome"
              value={statusFilter}
              onValueChange={(v) => {
                setStatusFilter(v as 'all' | 'allowed' | 'blocked');
              }}
              options={[
                { value: 'all', label: 'All outcomes' },
                { value: 'allowed', label: 'Allowed' },
                { value: 'blocked', label: 'Blocked' },
              ]}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-start text-xs">
            <thead>
              <tr className="border-b border-border text-text-3">
                <th className="py-2 font-medium">Action</th>
                <th className="py-2 font-medium">Actor</th>
                <th className="py-2 font-medium">Resource</th>
                <th className="py-2 font-medium">Outcome</th>
                <th className="py-2 font-medium">IP</th>
                <th className="py-2 font-medium">Timestamp</th>
                <th className="py-2 text-end font-medium">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {filtered.map((ev) => (
                <tr key={ev.id} className="hover:bg-overlay-hover">
                  <td className="py-2.5 font-mono font-medium text-text">{ev.action}</td>
                  <td className="py-2.5 text-text-2">{ev.actor}</td>
                  <td className="py-2.5 font-mono text-text-2">{ev.resource}</td>
                  <td className="py-2.5">
                    <Badge tone={ev.status === 'allowed' ? 'success' : 'danger'} size="sm">
                      {ev.status}
                    </Badge>
                  </td>
                  <td className="py-2.5 font-mono tabular-nums text-text-3">{ev.ip}</td>
                  <td className="py-2.5 text-text-3">
                    {formatDate(ev.timestamp, { dateStyle: 'medium', timeStyle: 'short' })}
                  </td>
                  <td className="py-2.5 text-end">
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      leftIcon={<Eye className="h-3.5 w-3.5" />}
                      onClick={() => {
                        setSelectedEvent(ev);
                      }}
                    >
                      Inspect
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Drawer
        open={Boolean(selectedEvent)}
        onOpenChange={(open) => {
          if (!open) setSelectedEvent(null);
        }}
        title={selectedEvent?.action ?? 'Audit event'}
        description={selectedEvent ? `${selectedEvent.actor} · ${selectedEvent.ip}` : undefined}
      >
        {selectedEvent ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs text-text-2">
              <ShieldAlert className="h-4 w-4 text-brand-text" aria-hidden="true" />
              <span>Sensitive keys in event metadata are automatically redacted.</span>
            </div>
            <JSONViewer data={selectedEvent.metadata} />
          </div>
        ) : null}
      </Drawer>
    </div>
  );
}
