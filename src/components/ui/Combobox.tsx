import * as RadixDialog from '@radix-ui/react-dialog';
import * as Popover from '@radix-ui/react-popover';
import { Check, ChevronDown, Plus, X } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { Field } from '@/components/ui/Field';
import { Spinner } from '@/components/ui/Spinner';
import { useControllableState } from '@/hooks/useControllableState';
import { useDebouncedCallback } from '@/hooks/useDebouncedCallback';
import { useIsMobile } from '@/hooks/useMediaQuery';
import { cn } from '@/lib/cn';

export interface ComboboxOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface ComboboxProps {
  id?: string;
  label?: ReactNode;
  helperText?: ReactNode;
  error?: string | undefined;
  options?: readonly ComboboxOption[];
  onAsyncSearch?: (query: string, signal: AbortSignal) => Promise<ComboboxOption[]>;
  multiple?: boolean;
  value?: string[] | undefined;
  defaultValue?: string[];
  onChange?: (values: string[]) => void;
  onCreateOption?: (label: string) => ComboboxOption | Promise<ComboboxOption>;
  maxVisibleChips?: number;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
}

export function Combobox({
  id,
  label,
  helperText,
  error,
  options = [],
  onAsyncSearch,
  multiple = false,
  value,
  defaultValue = [],
  onChange,
  onCreateOption,
  maxVisibleChips = 3,
  placeholder = 'Search or select...',
  disabled = false,
  required = false,
  className,
}: ComboboxProps) {
  const isMobile = useIsMobile();
  const listboxId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [asyncOptions, setAsyncOptions] = useState<ComboboxOption[] | null>(null);
  const [loading, setLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const [selectedValues, setSelectedValues] = useControllableState({
    value,
    defaultValue,
    onChange,
  });

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const { run: debouncedSearch } = useDebouncedCallback((q: string) => {
    if (!onAsyncSearch) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    void onAsyncSearch(q, controller.signal)
      .then((results) => {
        if (!controller.signal.aborted) {
          setAsyncOptions(results);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setAsyncOptions([]);
          setLoading(false);
        }
      });
  }, 220);

  const sourceOptions = asyncOptions ?? options;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || onAsyncSearch) return sourceOptions;
    return sourceOptions.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        (opt.description?.toLowerCase().includes(q) ?? false),
    );
  }, [onAsyncSearch, query, sourceOptions]);

  const selectedSet = useMemo(() => new Set(selectedValues), [selectedValues]);

  const toggleOption = (optValue: string) => {
    if (multiple) {
      if (selectedSet.has(optValue)) {
        setSelectedValues(selectedValues.filter((v) => v !== optValue));
      } else {
        setSelectedValues([...selectedValues, optValue]);
      }
    } else {
      setSelectedValues([optValue]);
      setOpen(false);
      setQuery('');
    }
  };

  const canCreate =
    Boolean(onCreateOption) &&
    query.trim().length > 0 &&
    !sourceOptions.some((opt) => opt.label.toLowerCase() === query.trim().toLowerCase());

  const handleCreate = async () => {
    if (!onCreateOption || !query.trim()) return;
    const created = await onCreateOption(query.trim());
    setAsyncOptions((prev) => [...(prev ?? options), created]);
    toggleOption(created.value);
    setQuery('');
  };

  const selectedLabels = selectedValues.map(
    (val) => sourceOptions.find((opt) => opt.value === val)?.label ?? val,
  );
  const visibleChips = selectedLabels.slice(0, maxVisibleChips);
  const overflowCount = Math.max(0, selectedLabels.length - maxVisibleChips);

  const renderOptionsPanel = () => (
    <div className="space-y-1">
      {multiple && filtered.length > 0 ? (
        <div className="flex items-center justify-between border-b border-border-subtle px-2 py-1 text-xs">
          <button
            type="button"
            onClick={() => {
              setSelectedValues(filtered.filter((o) => !o.disabled).map((o) => o.value));
            }}
            className="font-medium text-brand-text hover:underline"
          >
            Select all
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedValues([]);
            }}
            className="text-text-3 hover:text-text"
          >
            Clear
          </button>
        </div>
      ) : null}

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-6 text-xs text-text-3">
          <Spinner size="xs" label="Searching" />
          <span>Searching...</span>
        </div>
      ) : (
        <div id={listboxId} role="listbox" aria-multiselectable={multiple || undefined} className="max-h-60 overflow-y-auto p-1">
          {filtered.length === 0 && !canCreate ? (
            <div className="px-3 py-5 text-center text-xs text-text-3">No matching results.</div>
          ) : null}

          {filtered.map((option, index) => {
            const isSelected = selectedSet.has(option.value);
            const isActive = index === activeIndex;
            return (
              <button
                key={option.value}
                type="button"
                id={`${listboxId}-opt-${index}`}
                role="option"
                aria-selected={isSelected}
                disabled={option.disabled}
                onMouseEnter={() => {
                  setActiveIndex(index);
                }}
                onMouseDown={(event) => {
                  event.preventDefault();
                  if (!option.disabled) toggleOption(option.value);
                }}
                className={cn(
                  'flex min-h-[34px] w-full cursor-pointer items-center justify-between gap-2 rounded-sm px-2.5 py-1.5 text-start text-sm max-sm:min-h-[44px]',
                  isActive && 'bg-overlay-hover',
                  isSelected && 'bg-brand-subtle text-brand-text font-medium',
                  option.disabled && 'pointer-events-none opacity-45',
                )}
              >
                <div className="min-w-0 flex-1">
                  <span className="block truncate">{option.label}</span>
                  {option.description ? (
                    <span className="block truncate text-xs text-text-3">{option.description}</span>
                  ) : null}
                </div>
                {isSelected ? <Check className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" /> : null}
              </button>
            );
          })}

          {canCreate ? (
            <button
              type="button"
              onMouseDown={(event) => {
                event.preventDefault();
                void handleCreate();
              }}
              className="flex min-h-[34px] w-full items-center gap-2 rounded-sm px-2.5 py-1.5 text-start text-sm font-medium text-brand-text hover:bg-brand-subtle"
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Create &ldquo;{query.trim()}&rdquo;</span>
            </button>
          ) : null}
        </div>
      )}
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
        const inputArea = (
          <div
            className={cn(
              'flex min-h-control-md flex-wrap items-center gap-1.5 rounded-md border bg-surface px-2.5 py-1 shadow-input-inner transition-[border-color,box-shadow] duration-fast',
              invalid
                ? 'border-danger-solid focus-within:border-danger-solid focus-within:ring-[3px] focus-within:ring-danger-solid/20'
                : 'border-border hover:border-border-strong focus-within:border-brand focus-within:ring-[3px] focus-within:ring-brand/20',
              disabled && 'cursor-not-allowed bg-surface-2 opacity-75',
            )}
          >
            {multiple &&
              visibleChips.map((chipLabel, idx) => {
                const val = selectedValues[idx];
                return (
                  <span
                    key={`${val}-${idx}`}
                    className="inline-flex h-6 items-center gap-1 rounded-sm border border-border bg-surface-2 ps-2 pe-1 text-xs font-medium text-text"
                  >
                    <span className="max-w-[120px] truncate">{chipLabel}</span>
                    <button
                      type="button"
                      disabled={disabled}
                      aria-label={`Remove ${chipLabel}`}
                      onClick={(event) => {
                        event.stopPropagation();
                        if (val !== undefined) {
                          setSelectedValues(selectedValues.filter((item) => item !== val));
                        }
                      }}
                      className="inline-flex h-4 w-4 items-center justify-center rounded-xs text-text-3 hover:bg-overlay-hover hover:text-text"
                    >
                      <X className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </span>
                );
              })}

            {multiple && overflowCount > 0 ? (
              <span className="rounded-sm bg-surface-3 px-1.5 py-0.5 font-mono text-caption text-text-2">
                +{overflowCount}
              </span>
            ) : null}

            <input
              id={controlId}
              type="text"
              role="combobox"
              aria-expanded={open}
              aria-controls={listboxId}
              aria-autocomplete="list"
              aria-activedescendant={open && filtered[activeIndex] ? `${listboxId}-opt-${activeIndex}` : undefined}
              aria-invalid={invalid || undefined}
              aria-describedby={describedBy}
              disabled={disabled}
              value={open ? query : !multiple ? (selectedLabels[0] ?? '') : query}
              placeholder={selectedValues.length === 0 ? placeholder : ''}
              onFocus={() => {
                setOpen(true);
              }}
              onChange={(event) => {
                const next = event.target.value;
                setQuery(next);
                setActiveIndex(0);
                setOpen(true);
                if (onAsyncSearch) debouncedSearch(next);
              }}
              onKeyDown={(event) => {
                if (event.key === 'ArrowDown') {
                  event.preventDefault();
                  setOpen(true);
                  setActiveIndex((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
                } else if (event.key === 'ArrowUp') {
                  event.preventDefault();
                  setActiveIndex((prev) =>
                    filtered.length > 0 ? (prev <= 0 ? filtered.length - 1 : prev - 1) : 0,
                  );
                } else if (event.key === 'Enter' && open) {
                  event.preventDefault();
                  const active = filtered[activeIndex];
                  if (active && !active.disabled) {
                    toggleOption(active.value);
                  } else if (canCreate) {
                    void handleCreate();
                  }
                } else if (event.key === 'Backspace' && multiple && query === '' && selectedValues.length > 0) {
                  event.preventDefault();
                  setSelectedValues(selectedValues.slice(0, -1));
                } else if (event.key === 'Escape') {
                  setOpen(false);
                }
              }}
              className="min-w-[80px] flex-1 bg-transparent text-md text-text placeholder:text-text-3 focus:outline-none sm:text-sm"
            />

            <ChevronDown
              className={cn(
                'ms-auto h-4 w-4 shrink-0 text-text-3 transition-transform duration-fast',
                open && 'rotate-180',
              )}
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </div>
        );

        if (isMobile) {
          return (
            <RadixDialog.Root open={open} onOpenChange={setOpen}>
              <RadixDialog.Trigger asChild>{inputArea}</RadixDialog.Trigger>
              <RadixDialog.Portal>
                <RadixDialog.Overlay className="fixed inset-0 z-50 bg-[color:var(--backdrop)]" />
                <RadixDialog.Content className="fixed inset-0 z-50 flex flex-col bg-surface">
                  <div className="flex items-center gap-2 border-b border-border p-3">
                    <input
                      type="search"
                      value={query}
                      onChange={(e) => {
                        setQuery(e.target.value);
                        if (onAsyncSearch) debouncedSearch(e.target.value);
                      }}
                      placeholder={placeholder}
                      aria-label="Filter options"
                      className="h-10 flex-1 rounded-md border border-border bg-surface-2 px-3 text-md text-text focus:border-brand focus:outline-none"
                    />
                    <RadixDialog.Close asChild>
                      <button
                        type="button"
                        className="h-10 rounded-md bg-brand px-4 text-sm font-medium text-brand-foreground"
                      >
                        Done
                      </button>
                    </RadixDialog.Close>
                  </div>
                  <div className="flex-1 overflow-y-auto p-2">{renderOptionsPanel()}</div>
                </RadixDialog.Content>
              </RadixDialog.Portal>
            </RadixDialog.Root>
          );
        }

        return (
          <Popover.Root open={open} onOpenChange={setOpen}>
            <Popover.Anchor asChild>{inputArea}</Popover.Anchor>
            <Popover.Portal>
              <Popover.Content
                align="start"
                sideOffset={6}
                onOpenAutoFocus={(event) => {
                  event.preventDefault();
                }}
                style={{ width: 'var(--radix-popover-trigger-width)' }}
                className="z-50 rounded-lg border border-border bg-surface p-1 shadow-e4"
              >
                {renderOptionsPanel()}
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>
        );
      }}
    </Field>
  );
}
