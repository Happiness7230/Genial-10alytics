import * as RadixDialog from '@radix-ui/react-dialog';
import * as Popover from '@radix-ui/react-popover';
import {
  addDays,
  addMonths,
  endOfMonth,
  endOfWeek,
  format,
  isAfter,
  isBefore,
  isSameDay,
  isSameMonth,
  isValid,
  parseISO,
  startOfMonth,
  startOfWeek,
  subDays,
  subMonths,
} from 'date-fns';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { AnimatePresence, m } from 'motion/react';
import { useMemo, useState, type ReactNode } from 'react';
import { Field } from '@/components/ui/Field';
import { useControllableState } from '@/hooks/useControllableState';
import { useIsMobile } from '@/hooks/useMediaQuery';
import { cn } from '@/lib/cn';
import { DURATION_S, EASING } from '@/lib/motion';

function toIsoDate(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

function parseIsoSafe(raw: string | undefined): Date | null {
  if (!raw || !/^\d{4}-\d{2}-\d{2}$/.test(raw)) return null;
  const parsed = parseISO(raw);
  return isValid(parsed) ? parsed : null;
}

export interface DatePickerProps {
  id?: string;
  label?: ReactNode;
  helperText?: ReactNode;
  error?: string | undefined;
  /** ISO date YYYY-MM-DD */
  value?: string | undefined;
  defaultValue?: string;
  onChange?: (isoDate: string) => void;
  minDate?: string;
  maxDate?: string;
  isDateDisabled?: (date: Date) => boolean;
  locale?: string;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
}

export function DatePicker({
  id,
  label,
  helperText,
  error,
  value,
  defaultValue = '',
  onChange,
  minDate,
  maxDate,
  isDateDisabled,
  locale = 'en-US',
  placeholder = 'YYYY-MM-DD',
  disabled = false,
  required = false,
  className,
}: DatePickerProps) {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const [isoValue, setIsoValue] = useControllableState({
    value,
    defaultValue,
    onChange,
  });
  const [draft, setDraft] = useState(isoValue);
  const selectedDate = useMemo(() => parseIsoSafe(isoValue), [isoValue]);
  const [viewMonth, setViewMonth] = useState<Date>(() => selectedDate ?? new Date());
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);

  const minD = useMemo(() => parseIsoSafe(minDate), [minDate]);
  const maxD = useMemo(() => parseIsoSafe(maxDate), [maxDate]);

  const checkDisabled = (day: Date): boolean => {
    if (minD && isBefore(day, minD)) return true;
    if (maxD && isAfter(day, maxD)) return true;
    return isDateDisabled ? isDateDisabled(day) : false;
  };

  const weekdayLabels = useMemo(() => {
    const start = startOfWeek(new Date(2026, 0, 4), { weekStartsOn: 0 });
    return Array.from({ length: 7 }, (_, i) =>
      new Intl.DateTimeFormat(locale, { weekday: 'narrow' }).format(addDays(start, i)),
    );
  }, [locale]);

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(viewMonth), { weekStartsOn: 0 });
    const end = endOfWeek(endOfMonth(viewMonth), { weekStartsOn: 0 });
    const list: Date[] = [];
    let cursor = start;
    while (!isAfter(cursor, end)) {
      list.push(cursor);
      cursor = addDays(cursor, 1);
    }
    return list;
  }, [viewMonth]);

  const monthHeading = useMemo(
    () => new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(viewMonth),
    [locale, viewMonth],
  );

  const renderCalendar = () => (
    <div className="w-full space-y-3 p-3 sm:w-[272px]">
      <div className="flex items-center justify-between">
        <button
          type="button"
          aria-label="Previous month"
          onClick={() => {
            setSlideDirection(-1);
            setViewMonth((prev) => subMonths(prev, 1));
          }}
          className="inline-flex h-7 w-7 items-center justify-center rounded-sm text-text-2 hover:bg-overlay-hover hover:text-text"
        >
          <ChevronLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
        </button>
        <span className="text-sm font-semibold text-text">{monthHeading}</span>
        <button
          type="button"
          aria-label="Next month"
          onClick={() => {
            setSlideDirection(1);
            setViewMonth((prev) => addMonths(prev, 1));
          }}
          className="inline-flex h-7 w-7 items-center justify-center rounded-sm text-text-2 hover:bg-overlay-hover hover:text-text"
        >
          <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {weekdayLabels.map((wd, i) => (
          <span key={i} className="py-1 text-caption font-medium text-text-3">
            {wd}
          </span>
        ))}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <m.div
          key={format(viewMonth, 'yyyy-MM')}
          initial={{ opacity: 0, x: slideDirection * 12 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: slideDirection * -12 }}
          transition={{ duration: DURATION_S.base, ease: EASING.out }}
          className="grid grid-cols-7 gap-1"
        >
          {days.map((day) => {
            const iso = toIsoDate(day);
            const inMonth = isSameMonth(day, viewMonth);
            const isSelected = selectedDate ? isSameDay(day, selectedDate) : false;
            const dayDisabled = checkDisabled(day);
            return (
              <button
                key={iso}
                type="button"
                disabled={dayDisabled}
                aria-label={format(day, 'PPP')}
                aria-pressed={isSelected}
                onClick={() => {
                  setIsoValue(iso);
                  setDraft(iso);
                  setOpen(false);
                }}
                className={cn(
                  'inline-flex h-8 w-full items-center justify-center rounded-sm font-mono text-xs tabular-nums transition-colors duration-instant max-sm:h-10',
                  'hover:bg-overlay-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]',
                  'disabled:pointer-events-none disabled:opacity-35',
                  !inMonth && 'text-text-3/60',
                  inMonth && !isSelected && 'text-text',
                  isSelected && 'bg-brand font-medium text-brand-foreground hover:bg-brand-600',
                )}
              >
                {day.getDate()}
              </button>
            );
          })}
        </m.div>
      </AnimatePresence>

      <div className="flex items-center justify-between border-t border-border-subtle pt-2">
        <button
          type="button"
          onClick={() => {
            const today = toIsoDate(new Date());
            setIsoValue(today);
            setDraft(today);
            setViewMonth(new Date());
            setOpen(false);
          }}
          className="text-xs font-medium text-brand-text hover:underline"
        >
          Today
        </button>
        {isoValue ? (
          <button
            type="button"
            onClick={() => {
              setIsoValue('');
              setDraft('');
              setOpen(false);
            }}
            className="text-xs text-text-3 hover:text-text"
          >
            Clear
          </button>
        ) : null}
      </div>
    </div>
  );

  return (
    <Field
      id={id}
      label={label}
      helperText={helperText}
      error={error}
      required={required}
      disabled={disabled}
      className={className}
    >
      {({ id: controlId, describedBy, invalid }) => {
        const inputWrapper = (
          <div
            className={cn(
              'flex min-h-control-md items-center gap-2 rounded-md border bg-surface px-3 shadow-input-inner',
              invalid
                ? 'border-danger-solid focus-within:border-danger-solid focus-within:ring-[3px] focus-within:ring-danger-solid/20'
                : 'border-border hover:border-border-strong focus-within:border-brand focus-within:ring-[3px] focus-within:ring-brand/20',
              disabled && 'bg-surface-2 opacity-75',
            )}
          >
            <input
              id={controlId}
              type="text"
              inputMode="numeric"
              placeholder={placeholder}
              disabled={disabled}
              aria-invalid={invalid || undefined}
              aria-describedby={describedBy}
              value={draft}
              onChange={(event) => {
                const next = event.target.value;
                setDraft(next);
                const parsed = parseIsoSafe(next);
                if (parsed && !checkDisabled(parsed)) {
                  setIsoValue(next);
                  setViewMonth(parsed);
                }
              }}
              onBlur={() => {
                if (draft === '') {
                  setIsoValue('');
                } else if (!parseIsoSafe(draft)) {
                  setDraft(isoValue);
                }
              }}
              className="w-full min-w-0 bg-transparent font-mono text-md tabular-nums text-text placeholder:text-text-3 focus:outline-none sm:text-sm"
            />
            <button
              type="button"
              disabled={disabled}
              aria-label="Open calendar"
              onClick={() => {
                setOpen(true);
              }}
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-xs text-text-3 hover:bg-overlay-hover hover:text-text"
            >
              <CalendarIcon className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
        );

        if (isMobile) {
          return (
            <RadixDialog.Root open={open} onOpenChange={setOpen}>
              <div className="relative">{inputWrapper}</div>
              <RadixDialog.Portal>
                <RadixDialog.Overlay className="fixed inset-0 z-50 bg-[color:var(--backdrop)]" />
                <RadixDialog.Content className="fixed inset-x-0 bottom-0 z-50 rounded-t-2xl border-t border-border bg-surface pb-6 shadow-e5">
                  <div className="flex items-center justify-between border-b border-border px-4 py-3">
                    <RadixDialog.Title className="text-sm font-semibold text-text">
                      {label ?? 'Pick a date'}
                    </RadixDialog.Title>
                    <RadixDialog.Close asChild>
                      <button type="button" aria-label="Close calendar" className="p-1 text-text-3">
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </RadixDialog.Close>
                  </div>
                  {renderCalendar()}
                </RadixDialog.Content>
              </RadixDialog.Portal>
            </RadixDialog.Root>
          );
        }

        return (
          <Popover.Root open={open} onOpenChange={setOpen}>
            <Popover.Anchor asChild>{inputWrapper}</Popover.Anchor>
            <Popover.Portal>
              <Popover.Content
                align="start"
                sideOffset={6}
                className="z-50 rounded-lg border border-border bg-surface shadow-e4"
              >
                {renderCalendar()}
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>
        );
      }}
    </Field>
  );
}

export interface DateRange {
  start: string;
  end: string;
}

export interface DateRangePickerProps {
  id?: string;
  label?: ReactNode;
  helperText?: ReactNode;
  error?: string | undefined;
  value?: DateRange | undefined;
  defaultValue?: DateRange;
  onChange?: (range: DateRange) => void;
  locale?: string;
  disabled?: boolean;
  className?: string;
}

export function DateRangePicker({
  id,
  label = 'Date range',
  helperText,
  error,
  value,
  defaultValue = { start: '', end: '' },
  onChange,
  locale = 'en-US',
  disabled = false,
  className,
}: DateRangePickerProps) {
  const [open, setOpen] = useState(false);
  const [hoverIso, setHoverIso] = useState<string | null>(null);
  const [range, setRange] = useControllableState({
    value,
    defaultValue,
    onChange,
  });
  const [viewMonth, setViewMonth] = useState<Date>(() => parseIsoSafe(range.start) ?? new Date());

  const startD = parseIsoSafe(range.start);
  const endD = parseIsoSafe(range.end);

  const presets = [
    {
      label: 'Today',
      getRange: (): DateRange => {
        const t = toIsoDate(new Date());
        return { start: t, end: t };
      },
    },
    {
      label: 'Last 7 days',
      getRange: (): DateRange => ({
        start: toIsoDate(subDays(new Date(), 6)),
        end: toIsoDate(new Date()),
      }),
    },
    {
      label: 'This month',
      getRange: (): DateRange => ({
        start: toIsoDate(startOfMonth(new Date())),
        end: toIsoDate(endOfMonth(new Date())),
      }),
    },
  ];

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(viewMonth), { weekStartsOn: 0 });
    const end = endOfWeek(endOfMonth(viewMonth), { weekStartsOn: 0 });
    const list: Date[] = [];
    let cursor = start;
    while (!isAfter(cursor, end)) {
      list.push(cursor);
      cursor = addDays(cursor, 1);
    }
    return list;
  }, [viewMonth]);

  const handleDayClick = (day: Date) => {
    const iso = toIsoDate(day);
    if (!startD || endD) {
      setRange({ start: iso, end: '' });
      return;
    }
    if (isBefore(day, startD)) {
      setRange({ start: iso, end: range.start });
    } else {
      setRange({ start: range.start, end: iso });
      setOpen(false);
    }
  };

  return (
    <Field id={id} label={label} helperText={helperText} error={error} disabled={disabled} className={className}>
      {({ id: controlId, describedBy, invalid }) => (
        <Popover.Root open={open} onOpenChange={setOpen}>
          <Popover.Trigger asChild>
            <button
              id={controlId}
              type="button"
              disabled={disabled}
              aria-describedby={describedBy}
              className={cn(
                'flex min-h-control-md w-full items-center justify-between gap-2 rounded-md border bg-surface px-3 text-start font-mono text-sm tabular-nums shadow-input-inner',
                invalid ? 'border-danger-solid' : 'border-border hover:border-border-strong',
                disabled && 'cursor-not-allowed bg-surface-2 opacity-75',
              )}
            >
              <span className={range.start ? 'text-text' : 'text-text-3'}>
                {range.start ? `${range.start} → ${range.end ? range.end : '...'}` : 'Select date range'}
              </span>
              <CalendarIcon className="h-4 w-4 text-text-3" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Content
              align="start"
              sideOffset={6}
              className="z-50 flex flex-col gap-3 rounded-lg border border-border bg-surface p-3 shadow-e4 sm:flex-row"
            >
              <div className="flex flex-row gap-1 border-b border-border-subtle pb-2 sm:w-32 sm:flex-col sm:border-e sm:border-b-0 sm:pe-2 sm:pb-0">
                {presets.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setRange(preset.getRange());
                      setOpen(false);
                    }}
                    className="rounded-sm px-2 py-1.5 text-start text-xs font-medium text-text-2 hover:bg-overlay-hover hover:text-text"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="w-[248px] space-y-2">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    aria-label="Previous month"
                    onClick={() => {
                      setViewMonth((p) => subMonths(p, 1));
                    }}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-sm hover:bg-overlay-hover"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span className="text-xs font-semibold text-text">
                    {new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(
                      viewMonth,
                    )}
                  </span>
                  <button
                    type="button"
                    aria-label="Next month"
                    onClick={() => {
                      setViewMonth((p) => addMonths(p, 1));
                    }}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-sm hover:bg-overlay-hover"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="grid grid-cols-7 gap-1">
                  {days.map((day) => {
                    const iso = toIsoDate(day);
                    const isEdge =
                      (startD !== null && isSameDay(day, startD)) ||
                      (endD !== null && isSameDay(day, endD));
                    const previewEnd = endD ?? (hoverIso ? parseIsoSafe(hoverIso) : null);
                    const inSpan =
                      startD &&
                      previewEnd &&
                      isAfter(day, startD) &&
                      isBefore(day, previewEnd);

                    return (
                      <button
                        key={iso}
                        type="button"
                        onMouseEnter={() => {
                          setHoverIso(iso);
                        }}
                        onClick={() => {
                          handleDayClick(day);
                        }}
                        className={cn(
                          'h-8 rounded-sm font-mono text-xs tabular-nums transition-colors',
                          !isSameMonth(day, viewMonth) && 'text-text-3/50',
                          isEdge && 'bg-brand text-brand-foreground font-medium',
                          inSpan && !isEdge && 'bg-brand-subtle text-brand-text',
                          !isEdge && !inSpan && 'hover:bg-overlay-hover',
                        )}
                      >
                        {day.getDate()}
                      </button>
                    );
                  })}
                </div>
              </div>
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>
      )}
    </Field>
  );
}
