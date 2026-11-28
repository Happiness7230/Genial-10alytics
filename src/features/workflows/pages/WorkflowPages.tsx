import { useState } from 'react';
import { z } from 'zod';
import {
  CalendarView,
  ImportWizard,
  KanbanBoard,
  type KanbanCardItem,
} from '@/components/modules';
import { PageHeader } from '@/components/shared/PageHeader';
import { notify } from '@/lib/toast';

export function KanbanPage() {
  const [cards, setCards] = useState<KanbanCardItem[]>([
    {
      id: 'k-1',
      columnId: 'backlog',
      title: 'Verify Arabic RTL spacing on drawer edges',
      priority: 'medium',
      tags: ['i18n', 'rtl'],
      assigneeName: 'Ada Lovelace',
    },
    {
      id: 'k-2',
      columnId: 'in-progress',
      title: 'Run WCAG AA contrast audit on dark tokens',
      priority: 'high',
      tags: ['a11y'],
      assigneeName: 'Grace Hopper',
    },
    {
      id: 'k-3',
      columnId: 'review',
      title: 'Single-flight 401 refresh deduplication',
      priority: 'urgent',
      tags: ['security'],
      assigneeName: 'Alan Turing',
    },
    {
      id: 'k-4',
      columnId: 'done',
      title: 'CSP nonce & Trusted Types build plugin',
      priority: 'low',
      tags: ['platform'],
      assigneeName: 'Barbara Liskov',
    },
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Kanban Board"
        description="Pointer and keyboard drag-and-drop with WIP limits and accessible column transfers."
      />
      <KanbanBoard
        columns={[
          { id: 'backlog', title: 'Backlog', wipLimit: 5, accentColor: 'var(--neutral-400)' },
          { id: 'in-progress', title: 'In progress', wipLimit: 3, accentColor: 'var(--brand-500)' },
          { id: 'review', title: 'In review', wipLimit: 2, accentColor: 'var(--warning-solid)' },
          { id: 'done', title: 'Done', accentColor: 'var(--success-solid)' },
        ]}
        cards={cards}
        onCardsChange={setCards}
        onQuickAddCard={(columnId, title) => {
          setCards((prev) => [...prev, { id: `k_${Date.now()}`, columnId, title, priority: 'medium' }]);
          notify.success('Card added');
        }}
      />
    </div>
  );
}

export function CalendarPage() {
  const base = new Date();
  return (
    <div className="space-y-6">
      <PageHeader
        title="Release Calendar"
        description="Switch between Month, Week, and Agenda views."
      />
      <CalendarView
        events={[
          {
            id: 'c-1',
            title: 'Production v2.4 rollout',
            start: base,
            category: 'Release',
            tone: 'brand',
          },
          {
            id: 'c-2',
            title: 'Key rotation window',
            start: base,
            allDay: true,
            category: 'Security',
            tone: 'warning',
          },
        ]}
        onSelectEvent={(ev) => {
          notify.info(ev.title);
        }}
      />
    </div>
  );
}

const importRowSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.'),
  email: z.string().trim().email('Valid email required.'),
  department: z.string().trim().min(1, 'Department required.'),
});

export function ImportPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Data Import Wizard"
        description="Upload CSV or JSON records, map columns, inspect validation issues, and import safely."
      />
      <ImportWizard
        fields={[
          { key: 'name', label: 'Full name', required: true },
          { key: 'email', label: 'Work email', required: true },
          { key: 'department', label: 'Department', required: true },
        ]}
        rowSchema={importRowSchema}
        onImport={async (rows, onProgress) => {
          onProgress(100);
          await Promise.resolve();
          notify.success(`Imported ${rows.length} validated rows`);
        }}
      />
    </div>
  );
}
