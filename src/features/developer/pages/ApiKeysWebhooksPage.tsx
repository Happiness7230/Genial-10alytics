import { KeyRound, Plus, RefreshCw, Trash2, Webhook } from 'lucide-react';
import { useState } from 'react';
import { z } from 'zod';
import { PageHeader } from '@/components/shared/PageHeader';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Checkbox } from '@/components/ui/Checkbox';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { CopyButton } from '@/components/ui/CopyButton';
import { Dialog } from '@/components/ui/Dialog';
import { Form, FormField } from '@/components/ui/Form';
import { Input } from '@/components/ui/Input';
import { Tabs } from '@/components/ui/Tabs';
import { useZodForm } from '@/hooks/useZodForm';
import { useI18n } from '@/hooks/useI18n';
import { safeUrl } from '@/lib/security';
import { notify } from '@/lib/toast';

interface ApiKeyItem {
  id: string;
  name: string;
  prefix: string;
  scopes: readonly string[];
  createdAt: string;
  lastUsedAt: string;
}

interface WebhookEndpoint {
  id: string;
  url: string;
  events: readonly string[];
  active: boolean;
  lastStatus: number;
}

const AVAILABLE_SCOPES = ['users:read', 'users:write', 'webhooks:write', 'billing:read'] as const;

const createKeySchema = z.object({
  name: z.string().trim().min(2, 'Enter a descriptive key name.'),
});

const webhookSchema = z.object({
  url: z
    .string()
    .trim()
    .refine((val) => {
      const cleaned = safeUrl(val);
      return Boolean(cleaned?.startsWith('https://'));
    }, 'Webhook URL must use https://'),
});

export function ApiKeysWebhooksPage() {
  const { formatDate } = useI18n();
  const [keys, setKeys] = useState<ApiKeyItem[]>([
    {
      id: 'key-1',
      name: 'Production CI/CD',
      prefix: 'gnl_live_8a9f••••',
      scopes: ['users:read', 'webhooks:write'],
      createdAt: '2026-10-12',
      lastUsedAt: '2026-11-28',
    },
    {
      id: 'key-2',
      name: 'Analytics Warehouse Sync',
      prefix: 'gnl_live_3c11••••',
      scopes: ['users:read', 'billing:read'],
      createdAt: '2026-11-03',
      lastUsedAt: '2026-11-27',
    },
  ]);

  const [webhooks, setWebhooks] = useState<WebhookEndpoint[]>([
    {
      id: 'wh-1',
      url: 'https://hooks.genial.example.com/events',
      events: ['user.created', 'invoice.paid'],
      active: true,
      lastStatus: 200,
    },
  ]);

  const [createKeyOpen, setCreateKeyOpen] = useState(false);
  const [selectedScopes, setSelectedScopes] = useState<string[]>(['users:read']);
  const [revealedSecret, setRevealedSecret] = useState<string | null>(null);
  const [revokeTarget, setRevokeTarget] = useState<ApiKeyItem | null>(null);
  const [webhookModalOpen, setWebhookModalOpen] = useState(false);

  const keyForm = useZodForm({
    schema: createKeySchema,
    defaultValues: { name: '' },
  });

  const webhookForm = useZodForm({
    schema: webhookSchema,
    defaultValues: { url: '' },
  });

  const toggleScope = (scope: string) => {
    setSelectedScopes((prev) =>
      prev.includes(scope) ? prev.filter((s) => s !== scope) : [...prev, scope],
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="API Keys & Webhooks"
        description="Issue least-privilege API credentials and inspect outbound webhook endpoints."
      />

      {revealedSecret ? (
        <Alert
          tone="warning"
          title="Copy your new API key now"
          description="For security, this secret value is shown only once and cannot be retrieved again."
          action={{
            label: 'Dismiss',
            onClick: () => {
              setRevealedSecret(null);
            },
          }}
        />
      ) : null}

      {revealedSecret ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-brand-border bg-brand-subtle px-4 py-3">
          <code className="font-mono text-xs text-text">{revealedSecret}</code>
          <CopyButton value={revealedSecret} label="Copy key" />
        </div>
      ) : null}

      <Tabs
        items={[
          {
            value: 'keys',
            label: `API Keys (${keys.length})`,
            content: (
              <Card className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-text">Active API keys</h2>
                    <p className="text-xs text-text-3">
                      Tokens are hashed server-side; only prefixes are retained.
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    leftIcon={<Plus className="h-3.5 w-3.5" />}
                    onClick={() => {
                      setCreateKeyOpen(true);
                    }}
                  >
                    Create key
                  </Button>
                </div>

                <div className="divide-y divide-border-subtle">
                  {keys.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <KeyRound className="h-3.5 w-3.5 text-brand-text" aria-hidden="true" />
                          <span className="text-sm font-medium text-text">{item.name}</span>
                          <code className="rounded-xs bg-surface-2 px-1.5 py-0.5 font-mono text-caption text-text-2">
                            {item.prefix}
                          </code>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {item.scopes.map((sc) => (
                            <Badge key={sc} tone="neutral" size="sm">
                              {sc}
                            </Badge>
                          ))}
                          <span className="text-caption text-text-3">
                            Created {formatDate(item.createdAt)} · Last used{' '}
                            {formatDate(item.lastUsedAt)}
                          </span>
                        </div>
                      </div>

                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        leftIcon={<Trash2 className="h-3.5 w-3.5 text-danger-text" />}
                        onClick={() => {
                          setRevokeTarget(item);
                        }}
                      >
                        Revoke
                      </Button>
                    </div>
                  ))}
                </div>
              </Card>
            ),
          },
          {
            value: 'webhooks',
            label: `Webhooks (${webhooks.length})`,
            content: (
              <Card className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-text">Webhook endpoints</h2>
                    <p className="text-xs text-text-3">
                      HTTPS endpoints signed with HMAC-SHA256 delivery headers.
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    leftIcon={<Plus className="h-3.5 w-3.5" />}
                    onClick={() => {
                      setWebhookModalOpen(true);
                    }}
                  >
                    Add endpoint
                  </Button>
                </div>

                <div className="divide-y divide-border-subtle">
                  {webhooks.map((wh) => (
                    <div
                      key={wh.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Webhook className="h-3.5 w-3.5 text-brand-text" aria-hidden="true" />
                          <code className="text-xs font-medium text-text">{wh.url}</code>
                          <Badge tone={wh.active ? 'success' : 'neutral'} size="sm">
                            {wh.active ? `HTTP ${wh.lastStatus}` : 'Paused'}
                          </Badge>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {wh.events.map((ev) => (
                            <Badge key={ev} tone="info" size="sm">
                              {ev}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
                        onClick={() => {
                          notify.success(`Sent test delivery to ${wh.url}`);
                        }}
                      >
                        Test ping
                      </Button>
                    </div>
                  ))}
                </div>
              </Card>
            ),
          },
        ]}
      />

      <Dialog
        open={createKeyOpen}
        onOpenChange={setCreateKeyOpen}
        size="sm"
        title="Create scoped API key"
        description="Select the minimum scopes required for this integration."
      >
        <Form
          form={keyForm}
          onSubmit={async (vals) => {
            await Promise.resolve();
            const token = `gnl_live_${Math.random().toString(36).slice(2, 10)}${Math.random().toString(36).slice(2, 10)}`;
            setKeys((prev) => [
              {
                id: `key_${Date.now()}`,
                name: vals.name,
                prefix: `${token.slice(0, 13)}••••`,
                scopes: selectedScopes.length > 0 ? selectedScopes : ['users:read'],
                createdAt: new Date().toISOString().slice(0, 10),
                lastUsedAt: new Date().toISOString().slice(0, 10),
              },
              ...prev,
            ]);
            setRevealedSecret(token);
            keyForm.reset();
            setCreateKeyOpen(false);
            notify.success('API key issued');
          }}
        >
          <div className="space-y-4">
            <FormField
              form={keyForm}
              name="name"
              label="Key label"
              required
              render={({ field, id, describedBy, invalid }) => (
                <Input
                  id={id}
                  placeholder="e.g. Staging Deploy Runner"
                  aria-describedby={describedBy}
                  aria-invalid={invalid}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />

            <div className="space-y-2">
              <p className="text-xs font-medium text-text">Permissions</p>
              <div className="grid grid-cols-2 gap-2">
                {AVAILABLE_SCOPES.map((scope) => (
                  <Checkbox
                    key={scope}
                    label={scope}
                    checked={selectedScopes.includes(scope)}
                    onCheckedChange={() => {
                      toggleScope(scope);
                    }}
                  />
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setCreateKeyOpen(false);
                }}
              >
                Cancel
              </Button>
              <Button type="submit">Generate key</Button>
            </div>
          </div>
        </Form>
      </Dialog>

      <Dialog
        open={webhookModalOpen}
        onOpenChange={setWebhookModalOpen}
        size="sm"
        title="Register webhook endpoint"
        description="Only encrypted HTTPS destinations are accepted."
      >
        <Form
          form={webhookForm}
          onSubmit={async (vals) => {
            await Promise.resolve();
            setWebhooks((prev) => [
              {
                id: `wh_${Date.now()}`,
                url: vals.url,
                events: ['user.created', 'user.updated'],
                active: true,
                lastStatus: 200,
              },
              ...prev,
            ]);
            webhookForm.reset();
            setWebhookModalOpen(false);
            notify.success('Webhook endpoint registered');
          }}
        >
          <div className="space-y-4">
            <FormField
              form={webhookForm}
              name="url"
              label="Endpoint URL"
              required
              render={({ field, id, describedBy, invalid }) => (
                <Input
                  id={id}
                  placeholder="https://api.yourdomain.com/webhooks/genial"
                  aria-describedby={describedBy}
                  aria-invalid={invalid}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setWebhookModalOpen(false);
                }}
              >
                Cancel
              </Button>
              <Button type="submit">Add endpoint</Button>
            </div>
          </div>
        </Form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(revokeTarget)}
        tone="danger"
        title={`Revoke "${revokeTarget?.name ?? ''}"?`}
        description="Any integrations authenticating with this key will fail immediately."
        confirmLabel="Revoke key"
        onCancel={() => {
          setRevokeTarget(null);
        }}
        onConfirm={() => {
          if (!revokeTarget) return;
          setKeys((prev) => prev.filter((k) => k.id !== revokeTarget.id));
          notify.success(`Revoked ${revokeTarget.name}`);
          setRevokeTarget(null);
        }}
      />
    </div>
  );
}
