import type { ColumnDef } from '@tanstack/react-table';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { MotionProvider } from '@/app/providers/MotionProvider';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { DataTable, EditableCell, TooltipProvider } from '@/components/ui';

interface Item {
  id: string;
  name: string;
  formula: string;
}

function wrap(ui: React.ReactElement) {
  return (
    <ThemeProvider>
      <MotionProvider>
        <TooltipProvider>{ui}</TooltipProvider>
      </MotionProvider>
    </ThemeProvider>
  );
}

describe('Phase 6 DataTable', () => {
  it('supports row selection, bulk actions, expandable rows, and inline EditableCell validation', () => {
    const onBulk = vi.fn();
    const onCommit = vi.fn();

    const columns: ColumnDef<Item>[] = [
      {
        accessorKey: 'name',
        header: 'Name',
        cell: ({ row }) => (
          <EditableCell value={row.original.name} schema={z.string().min(3)} onCommit={onCommit} />
        ),
      },
      { accessorKey: 'formula', header: 'Formula' },
    ];

    render(
      wrap(
        <DataTable
          data={[
            { id: '1', name: 'Alpha', formula: '=SUM(A1:A2)' },
            { id: '2', name: 'Beta', formula: 'Safe' },
          ]}
          columns={columns}
          getRowId={(r) => r.id}
          bulkActions={[{ id: 'del', label: 'Archive', onAction: onBulk }]}
          renderExpandedRow={(row) => <p>Details: {row.formula}</p>}
        />,
      ),
    );

    // Expand first row
    const expandButtons = screen.getAllByRole('button', { name: 'Expand row' });
    if (expandButtons[0]) fireEvent.click(expandButtons[0]);
    expect(screen.getByText('Details: =SUM(A1:A2)')).toBeInTheDocument();

    // Select first row and trigger bulk action
    fireEvent.click(screen.getByRole('checkbox', { name: 'Select row 1' }));
    expect(screen.getByText('1 selected')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Archive' }));
    expect(onBulk).toHaveBeenCalledWith(
      [{ id: '1', name: 'Alpha', formula: '=SUM(A1:A2)' }],
      false,
    );

    // Inline cell validation
    fireEvent.click(screen.getByRole('button', { name: 'Alpha' }));
    const editor = screen.getByDisplayValue('Alpha');
    fireEvent.change(editor, { target: { value: 'A' } });
    fireEvent.keyDown(editor, { key: 'Enter' });
    expect(onCommit).not.toHaveBeenCalled();

    fireEvent.change(editor, { target: { value: 'Alpha Updated' } });
    fireEvent.keyDown(editor, { key: 'Enter' });
    expect(onCommit).toHaveBeenCalledWith('Alpha Updated');
  });
});
