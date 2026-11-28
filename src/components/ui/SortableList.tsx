import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface SortableItem {
  id: string;
  label: string;
  content?: ReactNode | undefined;
}

export interface SortableListProps<TItem extends SortableItem> {
  items: readonly TItem[];
  onReorder: (items: TItem[]) => void;
  renderItem?: ((item: TItem) => ReactNode) | undefined;
  className?: string | undefined;
}

function SortableRow<TItem extends SortableItem>({
  item,
  renderItem,
}: {
  item: TItem;
  renderItem?: ((item: TItem) => ReactNode) | undefined;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={cn(
        'flex items-center gap-3 rounded-lg border border-border bg-surface px-3 py-2.5 shadow-e1',
        isDragging && 'z-10 shadow-e3 ring-2 ring-brand/40',
      )}
    >
      <button
        type="button"
        aria-label={`Reorder ${item.label}`}
        {...attributes}
        {...listeners}
        className="inline-flex h-7 w-7 shrink-0 cursor-grab items-center justify-center rounded-xs text-text-3 hover:bg-overlay-hover hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)] active:cursor-grabbing"
      >
        <GripVertical className="h-4 w-4" aria-hidden="true" />
      </button>

      <div className="min-w-0 flex-1 text-sm text-text">
        {renderItem ? renderItem(item) : (item.content ?? item.label)}
      </div>
    </li>
  );
}

export function SortableList<TItem extends SortableItem>({
  items,
  onReorder,
  renderItem,
  className,
}: SortableListProps<TItem>) {
  const [announcement, setAnnouncement] = useState('');
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = items.findIndex((i) => i.id === active.id);
    const newIndex = items.findIndex((i) => i.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;

    const movedItem = items[oldIndex];
    const reordered = arrayMove([...items], oldIndex, newIndex);
    onReorder(reordered);
    if (movedItem) {
      setAnnouncement(
        `Moved ${movedItem.label} to position ${newIndex + 1} of ${items.length}.`,
      );
    }
  };

  return (
    <div>
      <div className="sr-only" aria-live="polite">
        {announcement}
      </div>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
          <ul className={cn('space-y-2', className)}>
            {items.map((item) => (
              <SortableRow key={item.id} item={item} renderItem={renderItem} />
            ))}
          </ul>
        </SortableContext>
      </DndContext>
    </div>
  );
}
