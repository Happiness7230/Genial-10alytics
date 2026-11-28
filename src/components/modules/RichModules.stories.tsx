import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { z } from 'zod';
import {
  AreaChartCard,
  BarChartCard,
  CalendarView,
  DonutChartCard,
  ImportWizard,
  KanbanBoard,
  MapView,
  type KanbanCardItem,
} from '@/components/modules';

const meta: Meta = {
  title: 'Rich Modules/Phase 8',
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj;

function KanbanStory() {
  const [cards, setCards] = useState<KanbanCardItem[]>([
    { id: 'k1', columnId: 'backlog', title: 'Design token contrast CI check', priority: 'high', tags: ['a11y'], assigneeName: 'Ada Lovelace' },
    { id: 'k2', columnId: 'active', title: 'Single-flight refresh coordinator', priority: 'urgent', tags: ['auth'], assigneeName: 'Grace Hopper' },
    { id: 'k3', columnId: 'review', title: 'Import wizard CSV escaping', priority: 'medium', tags: ['security'], assigneeName: 'Alan Turing' },
  ]);

  return (
    <KanbanBoard
      columns={[
        { id: 'backlog', title: 'Backlog', wipLimit: 4 },
        { id: 'active', title: 'In progress', wipLimit: 2 },
        { id: 'review', title: 'Review', wipLimit: 2 },
        { id: 'done', title: 'Done' },
      ]}
      cards={cards}
      onCardsChange={setCards}
      onQuickAddCard={(columnId, title) => {
        setCards((prev) => [...prev, { id: `k_${Date.now()}`, columnId, title }]);
      }}
    />
  );
}

export const Kanban: Story = {
  render: () => <KanbanStory />,
};

export const Calendar: Story = {
  render: () => {
    const base = new Date();
    return (
      <CalendarView
        events={[
          { id: 'e1', title: 'Design critique', start: base, category: 'Design', tone: 'brand' },
          { id: 'e2', title: 'Security signoff', start: base, allDay: true, category: 'Security', tone: 'success' },
        ]}
      />
    );
  },
};

export const AnalyticsCharts: Story = {
  render: () => (
    <div className="grid gap-4 lg:grid-cols-2">
      <AreaChartCard
        title="Net revenue retention"
        description="Rolling 6-month cohort growth"
        xKey="month"
        data={[
          { month: 'Jun', net: 108, gross: 96 },
          { month: 'Jul', net: 112, gross: 97 },
          { month: 'Aug', net: 118, gross: 98 },
          { month: 'Sep', net: 121, gross: 98 },
        ]}
        series={[
          { key: 'net', label: 'NRR %' },
          { key: 'gross', label: 'GRR %' },
        ]}
      />
      <BarChartCard
        title="Deployments by environment"
        xKey="day"
        stacked
        data={[
          { day: 'Mon', prod: 14, preview: 42 },
          { day: 'Tue', prod: 19, preview: 55 },
          { day: 'Wed', prod: 11, preview: 38 },
        ]}
        series={[
          { key: 'prod', label: 'Production' },
          { key: 'preview', label: 'Preview' },
        ]}
      />
      <DonutChartCard
        title="Traffic split"
        slices={[
          { name: 'Direct', value: 420 },
          { name: 'API', value: 310 },
          { name: 'SDK', value: 190 },
        ]}
      />
      <MapView
        markers={[
          { id: 'iad', label: 'US East (Virginia)', lat: 38.9, lng: -77.0, metric: '11ms', tone: 'success' },
          { id: 'fra', label: 'EU Central (Frankfurt)', lat: 50.1, lng: 8.6, metric: '16ms', tone: 'brand' },
          { id: 'sin', label: 'AP South (Singapore)', lat: 1.3, lng: 103.8, metric: '28ms', tone: 'warning' },
        ]}
      />
    </div>
  ),
};

export const CsvImportWizard: Story = {
  render: () => (
    <div className="mx-auto max-w-3xl">
      <ImportWizard
        fields={[
          { key: 'name', label: 'Name', required: true },
          { key: 'email', label: 'Email', required: true },
        ]}
        rowSchema={z.object({
          name: z.string().min(2),
          email: z.string().email(),
        })}
        onImport={async (_rows, setPct) => {
          setPct(100);
          await Promise.resolve();
        }}
      />
    </div>
  ),
};
