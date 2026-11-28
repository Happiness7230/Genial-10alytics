import type { ColumnDef, SortingState } from '@tanstack/react-table';
import { UploadCloud, UserPlus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { ImportWizard } from '@/components/modules';
import { PageHeader } from '@/components/shared/PageHeader';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { DataTable, EditableCell } from '@/components/ui/DataTable';
import { Dialog } from '@/components/ui/Dialog';
import { Drawer } from '@/components/ui/Drawer';
import { Form, FormField } from '@/components/ui/Form';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useI18n } from '@/hooks/useI18n';
import { useZodForm } from '@/hooks/useZodForm';
import {
  createUserInputSchema,
  useCreateUser,
  useDeleteUser,
  usePrefetchUser,
  useUpdateUser,
  useUsersList,
  type UserRecord,
} from '@/features/users';
import { notify } from '@/lib/toast';

const STATUS_TONE: Record<UserRecord['status'], 'success' | 'warning' | 'danger'> = {
  active: 'success',
  invited: 'warning',
  suspended: 'danger',
};

export function UsersPage() {
  const navigate = useNavigate();
  const { formatDate } = useI18n();
  const prefetchUser = usePrefetchUser();

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('');
  const [sorting, setSorting] = useState<SortingState>([{ id: 'createdAt', desc: true }]);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);

  const sortCol = sorting[0];
  const sortBy =
    sortCol?.id === 'name' ||
    sortCol?.id === 'email' ||
    sortCol?.id === 'role' ||
    sortCol?.id === 'status' ||
    sortCol?.id === 'department' ||
    sortCol?.id === 'lastActiveAt' ||
    sortCol?.id === 'createdAt'
      ? sortCol.id
      : 'createdAt';

  const listQuery = useUsersList({
    page,
    pageSize,
    ...(search ? { search } : {}),
    ...(roleFilter === 'owner' ||
    roleFilter === 'admin' ||
    roleFilter === 'member' ||
    roleFilter === 'viewer'
      ? { role: roleFilter }
      : {}),
    sortBy,
    sortDir: sortCol?.desc === false ? 'asc' : 'desc',
  });

  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const deleteUser = useDeleteUser();

  const inviteForm = useZodForm<z.infer<typeof createUserInputSchema>>({
    schema: createUserInputSchema,
    defaultValues: { name: '', email: '', role: 'member', department: 'Engineering' },
  });

  const columns = useMemo<ColumnDef<UserRecord>[]>(
    () => [
      {
        accessorKey: 'name',
        header: 'Member',
        cell: ({ row }) => (
          <div className="flex items-center gap-2.5">
            <Avatar name={row.original.name} size="xs" />
            <div className="min-w-0">
              <div className="truncate text-sm font-medium text-text">{row.original.name}</div>
              <div className="truncate text-caption text-text-3">{row.original.email}</div>
            </div>
          </div>
        ),
      },
      {
        accessorKey: 'department',
        header: 'Department',
        cell: ({ row }) => (
          <EditableCell
            value={row.original.department}
            schema={z.string().trim().min(1, 'Department is required.')}
            onCommit={async (nextDept) => {
              await updateUser.mutateAsync({
                id: row.original.id,
                input: { department: nextDept },
              });
            }}
          />
        ),
      },
      {
        accessorKey: 'role',
        header: 'Role',
        cell: ({ row }) => (
          <Badge tone={row.original.role === 'owner' ? 'brand' : 'neutral'} size="sm">
            {row.original.role}
          </Badge>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => (
          <Badge tone={STATUS_TONE[row.original.status]} size="sm">
            {row.original.status}
          </Badge>
        ),
      },
      {
        accessorKey: 'lastActiveAt',
        header: 'Last active',
        cell: ({ row }) => (
          <span className="font-mono text-xs tabular-nums text-text-3">
            {formatDate(row.original.lastActiveAt)}
          </span>
        ),
      },
    ],
    [formatDate, updateUser],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users"
        description="Server-paginated directory with optimistic inline edits, prefetch on hover, and bulk CSV import."
        primaryAction={{
          label: 'Add user',
          icon: <UserPlus className="h-3.5 w-3.5" />,
          onClick: () => {
            setInviteOpen(true);
          },
        }}
        secondaryActions={[
          {
            id: 'import-csv',
            label: 'Import CSV',
            icon: <UploadCloud className="h-3.5 w-3.5" />,
            onClick: () => {
              setImportOpen(true);
            },
          },
        ]}
      />

      <DataTable
        data={listQuery.data?.items ?? []}
        columns={columns}
        getRowId={(row) => row.id}
        loading={listQuery.isLoading}
        refetching={listQuery.isFetching && !listQuery.isLoading}
        error={listQuery.error ? 'Failed to load workspace users.' : undefined}
        onRetry={() => {
          void listQuery.refetch();
        }}
        manualMode
        page={page}
        pageSize={pageSize}
        totalItems={listQuery.data?.total ?? 0}
        onPageChange={setPage}
        onPageSizeChange={(nextSize) => {
          setPageSize(nextSize);
          setPage(1);
        }}
        sorting={sorting}
        onSortingChange={setSorting}
        search={search}
        onSearchChange={(q) => {
          setSearch(q);
          setPage(1);
        }}
        searchPlaceholder="Search name, email, department..."
        onRowHover={(row) => {
          prefetchUser(row.id);
        }}
        onRowClick={(row) => {
          void navigate(`/users/${row.id}`);
        }}
        activeFilterChips={
          roleFilter
            ? [
                {
                  id: 'role',
                  label: `Role: ${roleFilter}`,
                  onRemove: () => {
                    setRoleFilter('');
                    setPage(1);
                  },
                },
              ]
            : []
        }
        onClearAllFilters={() => {
          setRoleFilter('');
          setSearch('');
          setPage(1);
        }}
        filterDrawerContent={
          <div className="space-y-4">
            <Select
              label="Filter by role"
              clearable
              value={roleFilter}
              onValueChange={(next) => {
                setRoleFilter(next);
                setPage(1);
              }}
              options={[
                { value: 'owner', label: 'Owner' },
                { value: 'admin', label: 'Admin' },
                { value: 'member', label: 'Member' },
                { value: 'viewer', label: 'Viewer' },
              ]}
            />
          </div>
        }
        rowActions={(row) => [
          {
            id: 'view',
            label: 'Inspect profile',
            onSelect: (r) => {
              void navigate(`/users/${r.id}`);
            },
          },
          {
            id: 'suspend',
            label: row.status === 'suspended' ? 'Reactivate' : 'Suspend',
            onSelect: (r) => {
              void updateUser.mutateAsync({
                id: r.id,
                input: { status: r.status === 'suspended' ? 'active' : 'suspended' },
              });
            },
          },
          {
            id: 'delete',
            label: 'Remove user',
            danger: true,
            onSelect: (r) => {
              void deleteUser.mutateAsync(r.id);
            },
          },
        ]}
        bulkActions={[
          {
            id: 'suspend-selected',
            label: 'Suspend selected',
            tone: 'danger',
            onAction: (rows) => {
              for (const r of rows) {
                void updateUser.mutateAsync({ id: r.id, input: { status: 'suspended' } });
              }
              notify.success(`Updated ${rows.length} user(s)`);
            },
          },
        ]}
        exportFilename="genial-users.csv"
      />

      <Dialog
        open={inviteOpen}
        onOpenChange={setInviteOpen}
        size="sm"
        title="Add workspace user"
        description="Validated with Zod before dispatching an idempotent POST mutation."
      >
        <Form
          form={inviteForm}
          onSubmit={async (vals) => {
            await createUser.mutateAsync(vals);
            inviteForm.reset();
            setInviteOpen(false);
            notify.success(`Added ${vals.name}`);
          }}
        >
          <div className="space-y-4">
            <FormField
              form={inviteForm}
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
              form={inviteForm}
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
            <div className="grid grid-cols-2 gap-3">
              <FormField
                form={inviteForm}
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
              <FormField
                form={inviteForm}
                name="department"
                label="Department"
                render={({ field, id }) => (
                  <Input id={id} value={field.value} onChange={field.onChange} />
                )}
              />
            </div>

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
              <Button type="submit" loading={createUser.isPending}>
                Create user
              </Button>
            </div>
          </div>
        </Form>
      </Dialog>

      <Drawer
        open={importOpen}
        onOpenChange={setImportOpen}
        size="lg"
        title="Bulk import users"
        description="Upload a CSV or JSON file, map columns, and preview Zod validation before importing."
      >
        <ImportWizard
          fields={[
            { key: 'name', label: 'Name', required: true },
            { key: 'email', label: 'Email', required: true },
            { key: 'role', label: 'Role', required: true },
            { key: 'department', label: 'Department' },
          ]}
          rowSchema={createUserInputSchema}
          onImport={async (rows, onProgress) => {
            for (let i = 0; i < rows.length; i += 1) {
              const row = rows[i];
              if (row) {
                await createUser.mutateAsync(row);
              }
              onProgress(Math.round(((i + 1) / rows.length) * 100));
            }
            notify.success(`Imported ${rows.length} user(s)`);
          }}
        />
      </Drawer>
    </div>
  );
}
