import {
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  AlertTriangle,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  GripVertical,
  Plus,
} from 'lucide-react';
import { useMemo, useState, type ReactNode } from 'react';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { Input } from '@/components/ui/Input';
import { Popover } from '@/components/ui/Popover';
import { cn } from '@/lib/cn';

export type KanbanPriority = 'urgent' | 'high' | 'medium' | 'low';

export interface KanbanCardItem {
  id: string;
  columnId: string;
  title: string;
  description?: string | undefined;
  priority?: KanbanPriority | undefined;
  tags?: readonly string[] | undefined;
  assigneeName?: string | undefined;
}

export interface KanbanColumn {
  id: string;
  title: string;
  wipLimit?: number | undefined;
  accentColor?: string | undefined;
}

export interface KanbanBoardProps {
  columns: readonly KanbanColumn[];
  cards: readonly KanbanCardItem[];
  onCardsChange: (nextCards: KanbanCardItem[]) => void;
  onQuickAddCard?: ((columnId: string, title: string) => void) | undefined;
  renderCardFooter?: ((card: KanbanCardItem) => ReactNode) | undefined;
  className?: string | undefined;
}

const PRIORITY_BADGE_TONE: Record<KanbanPriority, 'danger' | 'warning' | 'info' | 'neutral'> = {
  urgent: 'danger',
  high: 'warning',
  medium: 'info',
  low: 'neutral',
};

function KanbanCardSurface({
  card,
  columns,
  onMoveToColumn,
  renderFooter,
  dragHandleProps,
  isDragging = false,
}: {
  card: KanbanCardItem;
  columns: readonly KanbanColumn[];
  onMoveToColumn?: ((cardId: string, targetColumnId: string) => void) | undefined;
  renderFooter?: ((card: KanbanCardItem) => ReactNode) | undefined;
  dragHandleProps?: Record<string, unknown> | undefined;
  isDragging?: boolean | undefined;
}) {
  const [moveMenuOpen, setMoveMenuOpen] = useState(false);

  return (
    <article
      className={cn(
        'group rounded-lg border border-border bg-surface p-3 shadow-e1 transition-shadow duration-fast',
        isDragging && 'shadow-e4 ring-2 ring-brand/40',
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-start gap-1.5">
          <button
            type="button"
            aria-label={`Reorder ${card.title}`}
            {...(dragHandleProps ?? {})}
            className="mt-0.5 inline-flex h-5 w-5 shrink-0 cursor-grab items-center justify-center rounded-xs text-text-3 opacity-60 transition-opacity hover:bg-overlay-hover hover:text-text group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)] active:cursor-grabbing"
          >
            <GripVertical className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <h4 className="text-sm font-medium leading-snug text-text">{card.title}</h4>
        </div>

        {onMoveToColumn ? (
          <Popover
            open={moveMenuOpen}
            onOpenChange={setMoveMenuOpen}
            title="Move card"
            align="end"
            className="w-48 p-1.5"
            trigger={
              <button
                type="button"
                aria-label={`Move ${card.title} to another column`}
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-xs text-text-3 hover:bg-overlay-hover hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]"
              >
                <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
              </button>
            }
          >
            <div className="space-y-0.5" role="menu">
              {columns.map((col) => (
                <button
                  key={col.id}
                  type="button"
                  role="menuitem"
                  disabled={col.id === card.columnId}
                  onClick={() => {
                    onMoveToColumn(card.id, col.id);
                    setMoveMenuOpen(false);
                  }}
                  className="flex w-full items-center justify-between rounded-sm px-2.5 py-1.5 text-start text-xs text-text hover:bg-overlay-hover disabled:cursor-default disabled:text-text-disabled"
                >
                  <span>{col.title}</span>
                  {col.id === card.columnId ? <span className="text-caption">Current</span> : null}
                </button>
              ))}
            </div>
          </Popover>
        ) : null}
      </div>

      {card.description ? (
        <p className="mt-1.5 line-clamp-2 ps-6 text-xs text-text-2">{card.description}</p>
      ) : null}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 ps-6">
        <div className="flex flex-wrap items-center gap-1.5">
          {card.priority ? (
            <Badge tone={PRIORITY_BADGE_TONE[card.priority]} size="sm">
              {card.priority}
            </Badge>
          ) : null}
          {card.tags?.map((tag) => (
            <span
              key={tag}
              className="rounded-xs border border-border-subtle bg-surface-2 px-1.5 py-0.5 text-caption text-text-2"
            >
              {tag}
            </span>
          ))}
        </div>

        {card.assigneeName ? <Avatar name={card.assigneeName} size="xs" /> : null}
      </div>

      {renderFooter ? <div className="mt-2.5 border-t border-border-subtle pt-2">{renderFooter(card)}</div> : null}
    </article>
  );
}

function SortableKanbanCard({
  card,
  columns,
  onMoveToColumn,
  renderFooter,
}: {
  card: KanbanCardItem;
  columns: readonly KanbanColumn[];
  onMoveToColumn: (cardId: string, targetColumnId: string) => void;
  renderFooter?: ((card: KanbanCardItem) => ReactNode) | undefined;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: card.id,
    data: { type: 'card', columnId: card.columnId },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} className={cn(isDragging && 'opacity-40')}>
      <KanbanCardSurface
        card={card}
        columns={columns}
        onMoveToColumn={onMoveToColumn}
        renderFooter={renderFooter}
        dragHandleProps={{ ...attributes, ...listeners }}
      />
    </div>
  );
}

function KanbanColumnContainer({
  column,
  cards,
  allColumns,
  collapsed,
  onToggleCollapse,
  onMoveToColumn,
  onQuickAddCard,
  renderCardFooter,
}: {
  column: KanbanColumn;
  cards: readonly KanbanCardItem[];
  allColumns: readonly KanbanColumn[];
  collapsed: boolean;
  onToggleCollapse: () => void;
  onMoveToColumn: (cardId: string, targetColumnId: string) => void;
  onQuickAddCard?: ((columnId: string, title: string) => void) | undefined;
  renderCardFooter?: ((card: KanbanCardItem) => ReactNode) | undefined;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: { type: 'column', columnId: column.id },
  });

  const [adding, setAdding] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');

  const overWipLimit = column.wipLimit !== undefined && cards.length > column.wipLimit;
  const atWipLimit = column.wipLimit !== undefined && cards.length === column.wipLimit;

  const commitQuickAdd = () => {
    const trimmed = draftTitle.trim();
    if (!trimmed) return;
    onQuickAddCard?.(column.id, trimmed);
    setDraftTitle('');
    setAdding(false);
  };

  if (collapsed) {
    return (
      <section
        ref={setNodeRef}
        aria-label={`${column.title} column (collapsed)`}
        className="flex w-12 shrink-0 flex-col items-center justify-between rounded-xl border border-border bg-surface-2/80 py-3"
      >
        <IconButton
          size="sm"
          variant="ghost"
          aria-label={`Expand ${column.title}`}
          onClick={onToggleCollapse}
        >
          <ChevronRight className="h-4 w-4 rtl:rotate-180" />
        </IconButton>
        <span
          className="text-xs font-medium text-text-2"
          style={{ writingMode: 'vertical-rl' }}
        >
          {column.title}
        </span>
        <Badge tone="neutral" size="sm" className="tabular-nums">
          {cards.length}
        </Badge>
      </section>
    );
  }

  return (
    <section
      ref={setNodeRef}
      aria-label={`${column.title} column`}
      className={cn(
        'flex w-[300px] shrink-0 flex-col rounded-xl border bg-surface-2/75 transition-colors duration-fast',
        isOver ? 'border-brand bg-brand-subtle/30' : 'border-border',
      )}
    >
      <header className="flex items-center justify-between gap-2 border-b border-border-subtle px-3 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          {column.accentColor ? (
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: column.accentColor }}
            />
          ) : null}
          <h3 className="truncate text-sm font-semibold text-text">{column.title}</h3>
          <span
            className={cn(
              'rounded-full px-1.5 py-0.5 font-mono text-caption font-medium tabular-nums',
              overWipLimit
                ? 'bg-danger-subtle text-danger-text'
                : atWipLimit
                  ? 'bg-warning-subtle text-warning-text'
                  : 'bg-surface-3 text-text-2',
            )}
          >
            {cards.length}
            {column.wipLimit !== undefined ? `/${column.wipLimit}` : ''}
          </span>
          {overWipLimit ? (
            <span
              title="WIP limit exceeded"
              className="inline-flex items-center text-danger-text"
              aria-label="WIP limit exceeded"
            >
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          ) : null}
        </div>

        <IconButton
          size="sm"
          variant="ghost"
          aria-label={`Collapse ${column.title}`}
          onClick={onToggleCollapse}
        >
          <ChevronLeft className="h-3.5 w-3.5 rtl:rotate-180" />
        </IconButton>
      </header>

      <SortableContext items={cards.map((c) => c.id)} strategy={verticalListSortingStrategy}>
        <div className="flex flex-1 flex-col gap-2.5 p-2.5">
          {cards.length === 0 ? (
            <div className="flex min-h-[76px] items-center justify-center rounded-lg border border-dashed border-border text-xs text-text-3">
              Drop card here
            </div>
          ) : (
            cards.map((card) => (
              <SortableKanbanCard
                key={card.id}
                card={card}
                columns={allColumns}
                onMoveToColumn={onMoveToColumn}
                renderFooter={renderCardFooter}
              />
            ))
          )}
        </div>
      </SortableContext>

      {onQuickAddCard ? (
        <div className="border-t border-border-subtle p-2.5">
          {adding ? (
            <div className="space-y-2">
              <Input
                size="sm"
                aria-label={`New card title in ${column.title}`}
                placeholder="Card title..."
                value={draftTitle}
                onChange={(event) => {
                  setDraftTitle(event.target.value);
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    commitQuickAdd();
                  } else if (event.key === 'Escape') {
                    setAdding(false);
                    setDraftTitle('');
                  }
                }}
              />
              <div className="flex items-center justify-end gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setAdding(false);
                    setDraftTitle('');
                  }}
                >
                  Cancel
                </Button>
                <Button type="button" size="sm" onClick={commitQuickAdd}>
                  Add
                </Button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setAdding(true);
              }}
              className="flex h-8 w-full items-center gap-1.5 rounded-md px-2 text-xs font-medium text-text-2 transition-colors hover:bg-overlay-hover hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add card</span>
            </button>
          )}
        </div>
      ) : null}
    </section>
  );
}

export function KanbanBoard({
  columns,
  cards,
  onCardsChange,
  onQuickAddCard,
  renderCardFooter,
  className,
}: KanbanBoardProps) {
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [collapsedColumns, setCollapsedColumns] = useState<Set<string>>(() => new Set());

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const cardsByColumn = useMemo(() => {
    const map = new Map<string, KanbanCardItem[]>();
    for (const col of columns) {
      map.set(col.id, []);
    }
    for (const card of cards) {
      const bucket = map.get(card.columnId);
      if (bucket) {
        bucket.push(card);
      }
    }
    return map;
  }, [cards, columns]);

  const activeCard = activeCardId ? cards.find((c) => c.id === activeCardId) ?? null : null;

  const moveCardToColumn = (cardId: string, targetColumnId: string) => {
    onCardsChange(
      cards.map((card) => (card.id === cardId ? { ...card, columnId: targetColumnId } : card)),
    );
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveCardId(String(event.active.id));
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;
    const activeId = String(active.id);
    const overId = String(over.id);

    const activeCardItem = cards.find((c) => c.id === activeId);
    if (!activeCardItem) return;

    const overIsColumn = columns.some((col) => col.id === overId);
    const overCardItem = cards.find((c) => c.id === overId);
    const targetColumnId = overIsColumn ? overId : overCardItem?.columnId;

    if (targetColumnId && targetColumnId !== activeCardItem.columnId) {
      onCardsChange(
        cards.map((c) => (c.id === activeId ? { ...c, columnId: targetColumnId } : c)),
      );
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveCardId(null);
    if (!over || active.id === over.id) return;

    const oldIndex = cards.findIndex((c) => c.id === String(active.id));
    const newIndex = cards.findIndex((c) => c.id === String(over.id));
    if (oldIndex >= 0 && newIndex >= 0) {
      onCardsChange(arrayMove([...cards], oldIndex, newIndex));
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div
        className={cn(
          'flex gap-4 overflow-x-auto pb-2',
          className,
        )}
      >
        {columns.map((column) => (
          <KanbanColumnContainer
            key={column.id}
            column={column}
            cards={cardsByColumn.get(column.id) ?? []}
            allColumns={columns}
            collapsed={collapsedColumns.has(column.id)}
            onToggleCollapse={() => {
              setCollapsedColumns((prev) => {
                const next = new Set(prev);
                if (next.has(column.id)) {
                  next.delete(column.id);
                } else {
                  next.add(column.id);
                }
                return next;
              });
            }}
            onMoveToColumn={moveCardToColumn}
            onQuickAddCard={onQuickAddCard}
            renderCardFooter={renderCardFooter}
          />
        ))}
      </div>

      <DragOverlay>
        {activeCard ? (
          <div className="w-[280px]">
            <KanbanCardSurface card={activeCard} columns={columns} isDragging />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
