import { ArrowLeft, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { PageHeader } from '@/components/shared/PageHeader';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Form, FormActions, FormField, FormSection } from '@/components/ui/Form';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { useZodForm } from '@/hooks/useZodForm';
import {
  updateUserInputSchema,
  useDeleteUser,
  useUpdateUser,
  useUserDetail,
} from '@/features/users';
import { notify } from '@/lib/toast';

export function UserDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const userQuery = useUserDetail(id);
  const updateUser = useUpdateUser();
  const deleteUser = useDeleteUser();
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const form = useZodForm({
    schema: updateUserInputSchema,
    defaultValues: {
      name: '',
      email: '',
      department: '',
      role: 'member',
      status: 'active',
    },
  });

  useEffect(() => {
    if (userQuery.data) {
      form.reset({
        name: userQuery.data.name,
        email: userQuery.data.email,
        department: userQuery.data.department,
        role: userQuery.data.role,
        status: userQuery.data.status,
      });
    }
  }, [form, userQuery.data]);

  if (userQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  const record = userQuery.data;
  if (!record) {
    return (
      <Card className="space-y-3">
        <p className="text-sm font-medium text-text">User record not found.</p>
        <Button
          type="button"
          variant="secondary"
          leftIcon={<ArrowLeft className="h-4 w-4 rtl:rotate-180" />}
          onClick={() => {
            void navigate('/users');
          }}
        >
          Back to users
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={record.name}
        description={record.email}
        breadcrumbs={[
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Users', to: '/users' },
          { label: record.name },
        ]}
        secondaryActions={[
          {
            id: 'remove-user',
            label: 'Remove user',
            icon: <Trash2 className="h-3.5 w-3.5 text-danger-text" />,
            onClick: () => {
              setConfirmDeleteOpen(true);
            },
          },
        ]}
      />

      <Card className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Avatar name={record.name} size="md" />
          <div>
            <div className="text-sm font-semibold text-text">{record.name}</div>
            <div className="font-mono text-caption text-text-3">{record.id}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone="brand">{record.role}</Badge>
          <Badge tone={record.status === 'active' ? 'success' : 'warning'}>{record.status}</Badge>
        </div>
      </Card>

      <Card>
        <Form
          form={form}
          warnOnUnsavedChanges
          onSubmit={async (vals) => {
            await updateUser.mutateAsync({ id: record.id, input: vals });
            notify.success('User profile updated');
          }}
        >
          <FormSection title="Identity" description="Account profile and workspace access" columns={2}>
            <FormField
              form={form}
              name="name"
              label="Full name"
              render={({ field, id: fieldId, describedBy, invalid }) => (
                <Input
                  id={fieldId}
                  aria-describedby={describedBy}
                  aria-invalid={invalid}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
              )}
            />
            <FormField
              form={form}
              name="email"
              label="Email"
              render={({ field, id: fieldId, describedBy, invalid }) => (
                <Input
                  id={fieldId}
                  type="email"
                  aria-describedby={describedBy}
                  aria-invalid={invalid}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
              )}
            />
            <FormField
              form={form}
              name="department"
              label="Department"
              render={({ field, id: fieldId }) => (
                <Input
                  id={fieldId}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
              )}
            />
            <FormField
              form={form}
              name="role"
              label="Role"
              render={({ field, id: fieldId }) => (
                <Select
                  id={fieldId}
                  value={field.value ?? 'member'}
                  onValueChange={field.onChange}
                  options={[
                    { value: 'owner', label: 'Owner' },
                    { value: 'admin', label: 'Admin' },
                    { value: 'member', label: 'Member' },
                    { value: 'viewer', label: 'Viewer' },
                  ]}
                />
              )}
            />
          </FormSection>
          <FormActions />
        </Form>
      </Card>

      <ConfirmDialog
        open={confirmDeleteOpen}
        tone="danger"
        title={`Remove ${record.name}?`}
        description="This revokes active workspace access immediately."
        confirmLabel="Remove"
        onCancel={() => {
          setConfirmDeleteOpen(false);
        }}
        onConfirm={() => {
          void deleteUser.mutateAsync(record.id).then(() => {
            notify.success(`Removed ${record.name}`);
            void navigate('/users');
          });
        }}
      />
    </div>
  );
}
