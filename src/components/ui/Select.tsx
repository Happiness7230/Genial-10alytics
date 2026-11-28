import * as RadixDialog from '@radix-ui/react-dialog';
import * as Popover from '@radix-ui/react-popover';
import { Check, ChevronDown, X } from 'lucide-react';
import { useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { Field } from '@/components/ui/Field';
import { Spinner } from '@/components/ui/Spinner';
import { useControllableState } from '@/hooks/useControllableState';
import { useIsMobile } from '@/hooks/useMediaQuery';
import { cn } from '@/lib/cn';

export interface SelectOption {
  value: string;
  label: string;
  description?: string;
  group?: string;
  disabled?: boolean;
  icon?: ReactNode;
}

export interface SelectProps {
  id?: string;
  label?: ReactNode;
  helperText?: ReactNode;
  error?: string | undefined;
  options: readonly SelectOption[];
  value?: string | undefined;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  clearable?: boolean;
  loading?: boolean;
  disabled?: boolean;
  required?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const TRIGGER_SIZES = {
  sm: 'min-h-control-sm text-xs',
  md: 'min-h-control-md text-md sm:text-sm',
  lg: 'min-h-control-lg text-md',
} as const;

export function Select({
  id,
  label,
  helperText,
  error,
  options,
  value,
  defaultValue = '',
  onValueChange,
  placeholder = 'Select an option...',
  clearable = false,
  loading = false,
  disabled = false,
  required = false,
  size = 'md',
  className,
}: SelectProps) {
  const listboxId = useId();
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const [typeahead, setTypeahead] = useState('');
  const typeaheadTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [selectedValue, setSelectedValue] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  });

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === selectedValue),
    [options, selectedValue],
  );

  const groupedOptions = useMemo(() => {
    const groups = new Map<string, SelectOption[]>();
    for (const option of options) {
      const groupName = option.group ?? '';
      const bucket = groups.get(groupName) ?? [];
      bucket.push(option);
      groups.set(groupName, bucket);
    }
    return Array.from(groups.entries());
  }, [options]);

  const handleSelect = (nextValue: string) => {
    setSelectedValue(nextValue);
    setOpen(false);
  };

  const handleTypeahead = (key: string) => {
    if (key.length !== 1 || !/[\w\s]/.test(key)) return;
    if (typeaheadTimer.current !== null) clearTimeout(typeaheadTimer.current);
    const nextQuery = `${typeahead}${key.toLowerCase()}`;
    setTypeahead(nextQuery);
    typeaheadTimer.current = setTimeout(() => {
      setTypeahead('');
    }, 600);

    const match = options.find(
      (opt) => !opt.disabled && opt.label.toLowerCase().startsWith(nextQuery),
    );
    if (match) {
      setSelectedValue(match.value);
    }
  };

  const renderList = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center gap-2 py-6 text-xs text-text-3">
          <Spinner size="xs" label="Loading options" />
          <span>Loading options...</span>
        </div>
      );
    }

    if (options.length === 0) {
      return <p className="px-3 py-6 text-center text-xs text-text-3">No options available.</p>;
    }

    return (
      <div id={listboxId} role="listbox" aria-label={typeof label === 'string' ? label : 'Options'} className="space-y-1">
        {groupedOptions.map(([groupName, items]) => (
          <div key={groupName || 'ungrouped'}>
            {groupName ? (
              <div className="px-2.5 py-1 text-caption font-medium uppercase tracking-wider text-text-3">
                {groupName}
              </div>
            ) : null}
            {items.map((option) => {
              const isSelected = option.value === selectedValue;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  disabled={option.disabled}
                  onClick={() => {
                    handleSelect(option.value);
                  }}
                  className={cn(
                    'flex min-h-[32px] w-full items-center gap-2 rounded-sm px-2.5 py-1.5 text-start text-sm transition-colors duration-instant pointer:coarse:min-h-[44px] max-sm:min-h-[44px]',
                    'hover:bg-overlay-hover focus-visible:bg-overlay-hover focus-visible:outline-none',
                    'disabled:pointer-events-none disabled:opacity-45',
                    isSelected ? 'bg-brand-subtle text-brand-text font-medium' : 'text-text',
                  )}
                >
                  {option.icon ? (
                    <span aria-hidden="true" className="inline-flex h-4 w-4 shrink-0 items-center">
                      {option.icon}
                    </span>
                  ) : null}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{option.label}</span>
                    {option.description ? (
                      <span className="block truncate text-xs text-text-3">{option.description}</span>
                    ) : null}
                  </span>
                  {isSelected ? (
                    <Check className="h-4 w-4 shrink-0 text-brand-text" strokeWidth={2} aria-hidden="true" />
                  ) : null}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    );
  };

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
        const triggerButton = (
          <div
            className={cn(
              'relative flex w-full items-center rounded-md border bg-surface shadow-input-inner transition-[border-color,box-shadow] duration-fast',
              TRIGGER_SIZES[size],
              invalid
                ? 'border-danger-solid focus-within:border-danger-solid focus-within:ring-[3px] focus-within:ring-danger-solid/20'
                : 'border-border hover:border-border-strong focus-within:border-brand focus-within:ring-[3px] focus-within:ring-brand/20',
              disabled && 'cursor-not-allowed bg-surface-2 opacity-75',
            )}
          >
            <button
              id={controlId}
              type="button"
              role="combobox"
              aria-controls={listboxId}
              aria-expanded={open}
              aria-haspopup="listbox"
              aria-invalid={invalid || undefined}
              aria-describedby={describedBy}
              disabled={disabled}
              onClick={() => {
                setOpen((prev) => !prev);
              }}
              onKeyDown={(event) => {
                if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  setOpen(true);
                } else {
                  handleTypeahead(event.key);
                }
              }}
              className="flex h-full w-full min-w-0 items-center justify-between gap-2 px-3 text-start focus:outline-none disabled:cursor-not-allowed"
            >
              <span className={cn('truncate', selectedOption ? 'text-text' : 'text-text-3')}>
                {selectedOption ? selectedOption.label : placeholder}
              </span>
              <ChevronDown
                className={cn(
                  'h-4 w-4 shrink-0 text-text-3 transition-transform duration-fast',
                  open && 'rotate-180',
                )}
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </button>

            {clearable && selectedValue && !disabled ? (
              <button
                type="button"
                aria-label="Clear selection"
                onClick={(event) => {
                  event.stopPropagation();
                  setSelectedValue('');
                }}
                className="me-1.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-xs text-text-3 hover:bg-overlay-hover hover:text-text"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              </button>
            ) : null}
          </div>
        );

        if (isMobile) {
          return (
            <RadixDialog.Root open={open} onOpenChange={setOpen}>
              <RadixDialog.Trigger asChild>{triggerButton}</RadixDialog.Trigger>
              <RadixDialog.Portal>
                <RadixDialog.Overlay className="fixed inset-0 z-50 bg-[color:var(--backdrop)] backdrop-blur-[2px]" />
                <RadixDialog.Content className="fixed inset-x-0 bottom-0 z-50 flex max-h-[75dvh] flex-col rounded-t-2xl border-t border-border bg-surface pb-6 shadow-e5">
                  <div className="flex justify-center py-2.5">
                    <span className="h-1 w-10 rounded-full bg-border-strong" aria-hidden="true" />
                  </div>
                  <div className="flex items-center justify-between border-b border-border px-4 pb-3">
                    <RadixDialog.Title className="text-base font-semibold text-text">
                      {label ?? 'Select option'}
                    </RadixDialog.Title>
                    <RadixDialog.Close asChild>
                      <button
                        type="button"
                        aria-label="Close"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-text-3 hover:bg-overlay-hover hover:text-text"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </RadixDialog.Close>
                  </div>
                  <div className="flex-1 overflow-y-auto p-2">{renderList()}</div>
                </RadixDialog.Content>
              </RadixDialog.Portal>
            </RadixDialog.Root>
          );
        }

        return (
          <Popover.Root open={open} onOpenChange={setOpen}>
            <Popover.Trigger asChild>{triggerButton}</Popover.Trigger>
            <Popover.Portal>
              <Popover.Content
                align="start"
                sideOffset={6}
                onKeyDown={(event) => {
                  handleTypeahead(event.key);
                }}
                style={{ width: 'var(--radix-popover-trigger-width)' }}
                className="z-50 max-h-72 overflow-y-auto rounded-lg border border-border bg-surface p-1 shadow-e4"
              >
                {renderList()}
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>
        );
      }}
    </Field>
  );
}
