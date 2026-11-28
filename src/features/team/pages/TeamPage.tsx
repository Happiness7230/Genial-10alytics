import { Check, Minus, Shield, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { z } from 'zod';
import { PageHeader } from '@/components/shared/PageHeader';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Dialog } from '@/components/ui/Dialog';
import { Form, FormField } from '@/components/ui/Form';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useZodForm } from '@/hooks/useZodForm';
import { PERMISSIONS, ROLE_PERMISSIONS, type Role } from '@/lib/permissions';
import { notify } from '@/lib/toast';

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: Role;
}

const INITIAL_TEAM: TeamMember[] = [
  { id: 'tm-1', name: 'Ada Lovelace', email: 'ada@genial.example.com', role: 'owner' },
  { id: 'tm-2', name: 'Grace Hopper', email: 'grace@genial.example.com', role: 'admin' },
  { id: 'tm-3', name: 'Barbara Liskov', email: 'barbara@genial.example.com', role: 'member' },
  { id: 'tm-4', name: 'Ken Thompson', email: 'ken@genial.example.com', role: 'viewer' },
];

const inviteSchema = z.object({
  name: z.string().trim().min(2, 'Enter teammate name.'),
  email: z.string().trim().email('Enter a valid email address.'),
  role: z.enum(['admin', 'member', 'viewer']),
});

const ROLES: readonly Role[] = ['owner', 'admin', 'member', 'viewer'];

export function TeamPage() {
  const [members, setMembers] = useState<TeamMember[]>(INITIAL_TEAM);
  const [inviteOpen, setInviteOpen] = useState(false);

  const form = useZodForm<z.infer<typeof inviteSchema>>({
    schema: inviteSchema,
    defaultValues: { name: '', email: '', role: 'member' },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Team & Permissions Matrix"
        description="Review role capabilities and manage member access across your workspace."
        primaryAction={{
          label: 'Invite member',
          icon: <UserPlus className="h-3.5 w-3.5" />,
          onClick: () => {
            setInviteOpen(true);
          },
        }}
      />

      <Card>
        <h2 className="mb-3 text-sm font-semibold text-text">Workspace members</h2>
        <div className="divide-y divide-border-subtle">
          {members.map((member) => (
            <div
              key={member.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
            >
              <div className="flex items-center gap-3">
                <Avatar name={member.name} size="sm" />
                <div>
                  <div className="text-sm font-medium text-text">{member.name}</div>
                  <div className="text-xs text-text-3">{member.email}</div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {member.role === 'owner' ? (
                  <Badge tone="brand">Owner</Badge>
                ) : (
                  <div className="w-36">
                    <Select
                      size="sm"
                      aria-label={`Role for ${member.name}`}
                      value={member.role}
                      onValueChange={(nextRole) => {
                        setMembers((prev) =>
                          prev.map((m) =>
                            m.id === member.id ? { ...m, role: nextRole as Role } : m,
                          ),
                        );
                        notify.success(`Updated ${member.name} to ${nextRole}`);
                      }}
                      options={[
                        { value: 'admin', label: 'Admin' },
                        { value: 'member', label: 'Member' },
                        { value: 'viewer', label: 'Viewer' },
                      ]}
                    />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <div className="mb-3 flex items-center gap-2">
          <Shield className="h-4 w-4 text-brand-text" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-text">RBAC capability matrix</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-start text-xs">
            <thead>
              <tr className="border-b border-border text-text-3">
                <th className="py-2 font-medium">Permission</th>
                {ROLES.map((r) => (
                  <th key={r} className="px-3 py-2 text-center font-medium capitalize">
                    {r}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {PERMISSIONS.map((perm) => (
                <tr key={perm}>
                  <td className="py-2 font-mono text-text">{perm}</td>
                  {ROLES.map((r) => {
                    const allowed = ROLE_PERMISSIONS[r].includes(perm);
                    return (
                      <td key={r} className="px-3 py-2 text-center">
                        {allowed ? (
                          <Check
                            className="mx-auto h-4 w-4 text-success-text"
                            aria-label={`${r} allowed ${perm}`}
                          />
                        ) : (
                          <Minus
                            className="mx-auto h-3.5 w-3.5 text-text-disabled"
                            aria-label={`${r} denied ${perm}`}
                          />
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Dialog
        open={inviteOpen}
        onOpenChange={setInviteOpen}
        size="sm"
        title="Invite teammate"
        description="Send a workspace invitation with an assigned initial role."
      >
        <Form
          form={form}
          onSubmit={async (vals) => {
            await Promise.resolve();
            setMembers((prev) => [
              ...prev,
              { id: `tm_${Date.now()}`, name: vals.name, email: vals.email, role: vals.role },
            ]);
            form.reset();
            setInviteOpen(false);
            notify.success(`Invitation sent to ${vals.email}`);
          }}
        >
          <div className="space-y-4">
            <FormField
              form={form}
              name="name"
              label="Full name"
              required
              render={({ field, id, describedBy, invalid }) => (
                <Input
                  id={id}
                  aria-describedby={describedBy}
                  aria-invalid={invalid}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
            <FormField
              form={form}
              name="email"
              label="Email"
              required
              render={({ field, id, describedBy, invalid }) => (
                <Input
                  id={id}
                  type="email"
                  aria-describedby={describedBy}
                  aria-invalid={invalid}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
            <FormField
              form={form}
              name="role"
              label="Role"
              render={({ field, id }) => (
                <Select
                  id={id}
                  value={field.value}
                  onValueChange={field.onChange}
                  options={[
                    { value: 'admin', label: 'Admin' },
                    { value: 'member', label: 'Member' },
                    { value: 'viewer', label: 'Viewer' },
                  ]}
                />
              )}
            />
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setInviteOpen(false);
                }}
              >
                Cancel
              </Button>
              <Button type="submit">Send invite</Button>
            </div>
          </div>
        </Form>
      </Dialog>
    </div>
  );
}
