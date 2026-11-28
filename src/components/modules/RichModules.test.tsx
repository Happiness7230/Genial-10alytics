import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { MotionProvider } from '@/app/providers/MotionProvider';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import {
  AreaChartCard,
  CalendarView,
  DonutChartCard,
  ImportWizard,
  KanbanBoard,
  MapView,
  Sparkline,
  type KanbanCardItem,
} from '@/components/modules';
import { TooltipProvider } from '@/components/ui';

function wrap(ui: React.ReactElement) {
  return (
    <ThemeProvider>
      <MotionProvider>
        <TooltipProvider>{ui}</TooltipProvider>
      </MotionProvider>
    </ThemeProvider>
  );
}

function KanbanHarness() {
  const [cards, setCards] = useState<KanbanCardItem[]>([
    { id: 'c1', columnId: 'todo', title: 'Audit CSP headers', priority: 'urgent', assigneeName: 'Ada Lovelace' },
    { id: 'c2', columnId: 'doing', title: 'Build chart tooltips', priority: 'medium', tags: ['viz'] },
  ]);

  return (
    <KanbanBoard
      columns={[
        { id: 'todo', title: 'To do', wipLimit: 1 },
        { id: 'doing', title: 'In progress', wipLimit: 3 },
        { id: 'done', title: 'Done' },
      ]}
      cards={cards}
      onCardsChange={setCards}
      onQuickAddCard={(columnId, title) => {
        setCards((prev) => [...prev, { id: `c_${prev.length + 1}`, columnId, title }]);
      }}
    />
  );
}

describe('Phase 8 Rich Modules', () => {
  it('supports KanbanBoard accessible column move and inline quick-add', async () => {
    render(wrap(<KanbanHarness />));

    expect(screen.getByText('Audit CSP headers')).toBeInTheDocument();
    expect(screen.getByText('1/1')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Move Audit CSP headers to another column' }));
    const doneOption = await screen.findByRole('menuitem', { name: 'Done' });
    fireEvent.click(doneOption);

    const addButtons = screen.getAllByRole('button', { name: 'Add card' });
    if (addButtons[0]) fireEvent.click(addButtons[0]);
    const input = await screen.findByLabelText('New card title in To do');
    fireEvent.change(input, { target: { value: 'Verify WCAG AA contrast' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));

    expect(screen.getByText('Verify WCAG AA contrast')).toBeInTheDocument();
  });

  it('switches CalendarView modes and handles event selection', () => {
    const onSelectEvent = vi.fn();
    const today = new Date(2026, 10, 28, 10, 30);

    render(
      wrap(
        <CalendarView
          initialDate={today}
          events={[
            {
              id: 'ev1',
              title: 'Architecture review',
              start: today,
              category: 'Engineering',
            },
          ]}
          onSelectEvent={onSelectEvent}
        />,
      ),
    );

    expect(screen.getByText('November 2026')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Architecture review'));
    expect(onSelectEvent).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('radio', { name: 'Agenda' }));
    expect(screen.getByText('Engineering')).toBeInTheDocument();
  });

  it('toggles Charts accessible Table view and renders DonutChartCard + Sparkline', () => {
    render(
      wrap(
        <div>
          <AreaChartCard
            title="Monthly active workspaces"
            xKey="month"
            data={[
              { month: 'Sep', active: 420 },
              { month: 'Oct', active: 510 },
            ]}
            series={[{ key: 'active', label: 'Active' }]}
          />
          <DonutChartCard
            title="Plan mix"
            slices={[
              { name: 'Pro', value: 65 },
              { name: 'Enterprise', value: 35 },
            ]}
          />
          <Sparkline values={[10, 14, 12, 18, 24]} label="Weekly signups trend" />
        </div>,
      ),
    );

    expect(screen.getByText('Monthly active workspaces')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Table' }));
    expect(screen.getByText('510')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Weekly signups trend' })).toBeInTheDocument();
  });

  it('parses CSV, maps columns, validates rows with Zod, and runs ImportWizard', async () => {
    const rowSchema = z.object({
      name: z.string().min(2, 'Name too short'),
      email: z.string().email('Invalid email'),
    });
    const onImport = vi.fn(async (_rows: readonly z.infer<typeof rowSchema>[], onProgress: (p: number) => void) => {
      onProgress(100);
      await Promise.resolve();
    });

    render(
      wrap(
        <ImportWizard
          fields={[
            { key: 'name', label: 'Full name', required: true },
            { key: 'email', label: 'Email', required: true },
          ]}
          rowSchema={rowSchema}
          onImport={onImport}
        />,
      ),
    );

    const csvContent = 'name,email\nAda Lovelace,ada@genial.example.com\nX,bad-email\n';
    const file = new File([csvContent], 'team.csv', { type: 'text/csv' });
    Object.defineProperty(file, 'text', {
      value: () => Promise.resolve(csvContent),
    });

    const input = screen.getByLabelText('Select CSV or JSON file');
    fireEvent.change(input, { target: { files: [file] } });

    expect(await screen.findByText('team.csv')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Validate rows' }));

    expect(await screen.findByText('1 valid')).toBeInTheDocument();
    expect(screen.getByText('1 invalid')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Import 1 row/i }));

    await waitFor(() => {
      expect(onImport).toHaveBeenCalledTimes(1);
      expect(screen.getByText('Imported 1 record')).toBeInTheDocument();
    });
  });

  it('filters MapView markers and displays selected marker details', () => {
    render(
      wrap(
        <MapView
          markers={[
            { id: 'us', label: 'US East', lat: 38.9, lng: -77.0, metric: '12ms' },
            { id: 'eu', label: 'EU Central', lat: 50.1, lng: 8.6, metric: '18ms' },
          ]}
        />,
      ),
    );

    fireEvent.click(screen.getByRole('button', { name: /EU Central, 18ms/i }));
    expect(screen.getByText('50.10, 8.60')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Filter map markers'), { target: { value: 'US' } });
    expect(screen.queryByRole('button', { name: /EU Central/i })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /US East/i })).toBeInTheDocument();
  });
});
