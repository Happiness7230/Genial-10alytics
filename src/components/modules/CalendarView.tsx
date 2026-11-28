import {
  addDays,
  addMonths,
  addWeeks,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
  subMonths,
  subWeeks,
} from 'date-fns';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Clock, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { Popover } from '@/components/ui/Popover';
import { SegmentedControl } from '@/components/ui/ToggleGroup';
import { cn } from '@/lib/cn';

export type CalendarViewMode = 'month' | 'week' | 'agenda';

export interface CalendarEventItem {
  id: string;
  title: string;
  start: Date;
  end?: Date | undefined;
  allDay?: boolean | undefined;
  tone?: 'brand' | 'success' | 'warning' | 'danger' | 'info' | undefined;
  category?: string | undefined;
}

export interface CalendarViewProps {
  events: readonly CalendarEventItem[];
  initialDate?: Date | undefined;
  view?: CalendarViewMode | undefined;
  onViewChange?: ((view: CalendarViewMode) => void) | undefined;
  onSelectDate?: ((date: Date) => void) | undefined;
  onSelectEvent?: ((event: CalendarEventItem) => void) | undefined;
  onCreateEvent?: ((date: Date) => void) | undefined;
  className?: string | undefined;
}

const EVENT_TONE_CLASSES: Record<NonNullable<CalendarEventItem['tone']>, string> = {
  brand: 'border-brand-border bg-brand-subtle text-brand-text',
  success: 'border-success-border bg-success-subtle text-success-text',
  warning: 'border-warning-border bg-warning-subtle text-warning-text',
  danger: 'border-danger-border bg-danger-subtle text-danger-text',
  info: 'border-info-border bg-info-subtle text-info-text',
};

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export function CalendarView({
  events,
  initialDate,
  view: controlledView,
  onViewChange,
  onSelectDate,
  onSelectEvent,
  onCreateEvent,
  className,
}: CalendarViewProps) {
  const [cursorDate, setCursorDate] = useState<Date>(() => initialDate ?? new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(() => initialDate ?? new Date());
  const [internalView, setInternalView] = useState<CalendarViewMode>('month');
  const activeView = controlledView ?? internalView;

  const setView = (next: CalendarViewMode) => {
    setInternalView(next);
    onViewChange?.(next);
  };

  const monthDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(cursorDate), { weekStartsOn: 0 });
    const end = endOfWeek(endOfMonth(cursorDate), { weekStartsOn: 0 });
    const days: Date[] = [];
    let current = start;
    while (current <= end) {
      days.push(current);
      current = addDays(current, 1);
    }
    return days;
  }, [cursorDate]);

  const weekDays = useMemo(() => {
    const start = startOfWeek(cursorDate, { weekStartsOn: 0 });
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  }, [cursorDate]);

  const agendaDays = useMemo(() => {
    return Array.from({ length: 14 }, (_, i) => addDays(cursorDate, i));
  }, [cursorDate]);

  const eventsOnDay = (day: Date) =>
    events.filter((ev) => isSameDay(ev.start, day)).sort((a, b) => a.start.getTime() - b.start.getTime());

  const handleNavigate = (dir: -1 | 1) => {
    if (activeView === 'month') {
      setCursorDate((prev) => (dir === 1 ? addMonths(prev, 1) : subMonths(prev, 1)));
    } else if (activeView === 'week') {
      setCursorDate((prev) => (dir === 1 ? addWeeks(prev, 1) : subWeeks(prev, 1)));
    } else {
      setCursorDate((prev) => addDays(prev, dir * 14));
    }
  };

  const headingLabel =
    activeView === 'month'
      ? format(cursorDate, 'MMMM yyyy')
      : activeView === 'week'
        ? `${format(weekDays[0] ?? cursorDate, 'MMM d')} – ${format(weekDays[6] ?? cursorDate, 'MMM d, yyyy')}`
        : `Agenda from ${format(cursorDate, 'MMM d, yyyy')}`;

  return (
    <section
      aria-label="Calendar"
      className={cn('overflow-hidden rounded-xl border border-border bg-surface shadow-e1', className)}
    >
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <IconButton
              size="sm"
              variant="secondary"
              aria-label="Previous period"
              onClick={() => {
                handleNavigate(-1);
              }}
            >
              <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
            </IconButton>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => {
                const now = new Date();
                setCursorDate(now);
                setSelectedDate(now);
              }}
            >
              Today
            </Button>
            <IconButton
              size="sm"
              variant="secondary"
              aria-label="Next period"
              onClick={() => {
                handleNavigate(1);
              }}
            >
              <ChevronRight className="h-4 w-4 rtl:rotate-180" />
            </IconButton>
          </div>

          <h2 className="ms-1 text-base font-semibold tracking-tight text-text">{headingLabel}</h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl
            ariaLabel="Calendar view"
            value={activeView}
            onValueChange={setView}
            options={[
              { value: 'month', label: 'Month' },
              { value: 'week', label: 'Week' },
              { value: 'agenda', label: 'Agenda' },
            ]}
          />

          {onCreateEvent ? (
            <Button
              type="button"
              size="sm"
              leftIcon={<Plus className="h-3.5 w-3.5" />}
              onClick={() => {
                onCreateEvent(selectedDate);
              }}
            >
              New event
            </Button>
          ) : null}
        </div>
      </header>

      {activeView === 'month' ? (
        <div>
          <div className="grid grid-cols-7 border-b border-border bg-surface-2/60">
            {WEEKDAY_LABELS.map((day) => (
              <div
                key={day}
                className="px-2 py-2 text-center text-caption font-semibold uppercase tracking-wider text-text-3"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 divide-x divide-y divide-border-subtle">
            {monthDays.map((day) => {
              const dayEvents = eventsOnDay(day);
              const inCurrentMonth = isSameMonth(day, cursorDate);
              const today = isToday(day);
              const selected = isSameDay(day, selectedDate);
              const visibleEvents = dayEvents.slice(0, 2);
              const overflowCount = dayEvents.length - visibleEvents.length;

              return (
                <div
                  key={day.toISOString()}
                  className={cn(
                    'min-h-[104px] p-1.5 transition-colors duration-instant',
                    !inCurrentMonth && 'bg-surface-2/40 text-text-3',
                    selected && 'bg-brand-subtle/35',
                  )}
                >
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      aria-label={format(day, 'PPPP')}
                      aria-pressed={selected}
                      onClick={() => {
                        setSelectedDate(day);
                        onSelectDate?.(day);
                      }}
                      className={cn(
                        'inline-flex h-6 w-6 items-center justify-center rounded-full font-mono text-xs tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]',
                        today
                          ? 'bg-brand font-semibold text-brand-foreground'
                          : 'hover:bg-overlay-hover',
                      )}
                    >
                      {format(day, 'd')}
                    </button>
                    {onCreateEvent ? (
                      <button
                        type="button"
                        aria-label={`Add event on ${format(day, 'MMM d')}`}
                        onClick={() => {
                          onCreateEvent(day);
                        }}
                        className="inline-flex h-5 w-5 items-center justify-center rounded-xs text-text-3 opacity-0 transition-opacity hover:bg-overlay-hover hover:text-text focus:opacity-100 [div:hover>&]:opacity-100"
                      >
                        <Plus className="h-3 w-3" aria-hidden="true" />
                      </button>
                    ) : null}
                  </div>

                  <div className="mt-1 space-y-1">
                    {visibleEvents.map((ev) => (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => {
                          onSelectEvent?.(ev);
                        }}
                        className={cn(
                          'flex w-full items-center gap-1 truncate rounded-xs border px-1.5 py-0.5 text-start text-caption font-medium transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]',
                          EVENT_TONE_CLASSES[ev.tone ?? 'brand'],
                        )}
                      >
                        {!ev.allDay ? (
                          <span className="shrink-0 font-mono text-[10px] tabular-nums opacity-80">
                            {format(ev.start, 'HH:mm')}
                          </span>
                        ) : null}
                        <span className="truncate">{ev.title}</span>
                      </button>
                    ))}

                    {overflowCount > 0 ? (
                      <Popover
                        title={format(day, 'EEEE, MMM d')}
                        className="w-64 p-2.5"
                        trigger={
                          <button
                            type="button"
                            className="w-full rounded-xs px-1 text-start text-caption font-medium text-text-3 hover:bg-overlay-hover hover:text-text"
                          >
                            +{overflowCount} more
                          </button>
                        }
                      >
                        <div className="space-y-1.5">
                          {dayEvents.map((ev) => (
                            <button
                              key={ev.id}
                              type="button"
                              onClick={() => {
                                onSelectEvent?.(ev);
                              }}
                              className={cn(
                                'flex w-full items-center justify-between gap-2 rounded-sm border px-2 py-1 text-start text-xs',
                                EVENT_TONE_CLASSES[ev.tone ?? 'brand'],
                              )}
                            >
                              <span className="truncate font-medium">{ev.title}</span>
                              <span className="shrink-0 font-mono text-caption tabular-nums">
                                {ev.allDay ? 'All day' : format(ev.start, 'HH:mm')}
                              </span>
                            </button>
                          ))}
                        </div>
                      </Popover>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {activeView === 'week' ? (
        <div className="grid grid-cols-1 divide-y divide-border-subtle md:grid-cols-7 md:divide-x md:divide-y-0">
          {weekDays.map((day) => {
            const dayEvents = eventsOnDay(day);
            const today = isToday(day);
            return (
              <div key={day.toISOString()} className="min-h-[220px] p-2.5">
                <div className="mb-2 flex items-center justify-between border-b border-border-subtle pb-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-caption uppercase text-text-3">{format(day, 'EEE')}</span>
                    <span
                      className={cn(
                        'inline-flex h-6 w-6 items-center justify-center rounded-full font-mono text-xs tabular-nums',
                        today ? 'bg-brand font-semibold text-brand-foreground' : 'text-text',
                      )}
                    >
                      {format(day, 'd')}
                    </span>
                  </div>
                  <Badge tone="neutral" size="sm" className="tabular-nums">
                    {dayEvents.length}
                  </Badge>
                </div>

                <div className="space-y-1.5">
                  {dayEvents.length === 0 ? (
                    <p className="py-4 text-center text-caption text-text-3">No events</p>
                  ) : (
                    dayEvents.map((ev) => (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => {
                          onSelectEvent?.(ev);
                        }}
                        className={cn(
                          'block w-full rounded-md border p-2 text-start text-xs transition-opacity hover:opacity-85',
                          EVENT_TONE_CLASSES[ev.tone ?? 'brand'],
                        )}
                      >
                        <div className="font-medium">{ev.title}</div>
                        <div className="mt-0.5 flex items-center gap-1 font-mono text-caption tabular-nums opacity-80">
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          <span>{ev.allDay ? 'All day' : format(ev.start, 'HH:mm')}</span>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

      {activeView === 'agenda' ? (
        <div className="divide-y divide-border-subtle">
          {agendaDays.every((d) => eventsOnDay(d).length === 0) ? (
            <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
              <CalendarIcon className="h-6 w-6 text-text-3" aria-hidden="true" />
              <p className="text-sm font-medium text-text">No upcoming events in this window</p>
              <p className="text-xs text-text-3">Switch period or add an event to your schedule.</p>
            </div>
          ) : (
            agendaDays.map((day) => {
              const dayEvents = eventsOnDay(day);
              if (dayEvents.length === 0) return null;
              return (
                <div key={day.toISOString()} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-start sm:gap-6">
                  <div className="w-36 shrink-0">
                    <div className="text-xs font-semibold text-text">{format(day, 'EEEE')}</div>
                    <div className="font-mono text-caption tabular-nums text-text-3">
                      {format(day, 'MMM d, yyyy')}
                    </div>
                  </div>
                  <div className="flex-1 space-y-1.5">
                    {dayEvents.map((ev) => (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => {
                          onSelectEvent?.(ev);
                        }}
                        className={cn(
                          'flex w-full items-center justify-between gap-3 rounded-md border px-3 py-2 text-start text-xs transition-opacity hover:opacity-85',
                          EVENT_TONE_CLASSES[ev.tone ?? 'brand'],
                        )}
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="truncate font-medium">{ev.title}</span>
                          {ev.category ? (
                            <Badge tone="neutral" size="sm">
                              {ev.category}
                            </Badge>
                          ) : null}
                        </div>
                        <span className="shrink-0 font-mono text-caption tabular-nums">
                          {ev.allDay ? 'All day' : format(ev.start, 'HH:mm')}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : null}
    </section>
  );
}
