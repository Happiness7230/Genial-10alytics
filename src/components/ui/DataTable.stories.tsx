import type { Meta, StoryObj } from '@storybook/react';
import type { ColumnDef } from '@tanstack/react-table';
import { z } from 'zod';
import { MotionProvider } from '@/app/providers/MotionProvider';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { Badge, DataTable, EditableCell, TooltipProvider } from '@/components/ui';

interface DemoRow {
  id: string;
  name: string;
  email: string;
  role: string;
  status: 'active' | 'invited';
}

const DEMO_ROWS: DemoRow[] = [
  { id: '1', name: 'Ada Lovelace', email: 'ada@genial.dev', role: 'Owner', status: 'active' },
  { id: '2', name: 'Grace Hopper', email: 'grace@genial.dev', role: 'Admin', status: 'active' },
  { id: '3', name: 'Margaret Hamilton', email: 'margaret@genial.dev', role: 'Member', status: 'invited' },
];

const COLUMNS: ColumnDef<DemoRow>[] = [
  {
    accessorKey: 'name',
    header: 'Name',
    cell: ({ row }) => (
      <EditableCell
        value={row.original.name}
        schema={z.string().min(2)}
        onCommit={() => undefined}
      />
    ),
  },
  { accessorKey: 'email', header: 'Email' },
  { accessorKey: 'role', header: 'Role' },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => (
      <Badge tone={row.original.status === 'active' ? 'success' : 'warning'} dot>
        {row.original.status}
      </Badge>
    ),
  },
];

const meta: Meta<typeof DataTable<DemoRow>> = {
  title: 'Data/DataTable',
  component: DataTable<DemoRow>,
  decorators: [
    (Story) => (
      <ThemeProvider>
        <MotionProvider>
          <TooltipProvider>
            <div className="max-w-5xl p-6">
              <Story />
            </div>
          </TooltipProvider>
        </MotionProvider>
      </ThemeProvider>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof DataTable<DemoRow>>;

export const Default: Story = {
  args: {
    data: DEMO_ROWS,
    columns: COLUMNS,
    getRowId: (row) => row.id,
    bulkActions: [{ id: 'archive', label: 'Archive', onAction: () => undefined }],
    renderExpandedRow: (row) => (
      <p className="text-xs text-text-2">Expanded details for {row.email}</p>
    ),
  },
};
