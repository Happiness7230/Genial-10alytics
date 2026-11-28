import { MapPin } from 'lucide-react';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Field } from '@/components/ui/Field';
import { Spinner } from '@/components/ui/Spinner';
import { useDebouncedCallback } from '@/hooks/useDebouncedCallback';
import { cn } from '@/lib/cn';

export interface AddressSuggestion {
  id: string;
  label: string;
  street: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
}

export interface AddressAutocompleteProps {
  id?: string;
  label?: ReactNode;
  helperText?: ReactNode;
  error?: string | undefined;
  value?: string;
  placeholder?: string;
  fetchSuggestions: (query: string, signal: AbortSignal) => Promise<AddressSuggestion[]>;
  onSelect: (address: AddressSuggestion) => void;
  onQueryChange?: (query: string) => void;
  disabled?: boolean;
  required?: boolean;
  className?: string;
}

export function AddressAutocomplete({
  id,
  label = 'Address',
  helperText,
  error,
  value,
  placeholder = 'Start typing an address...',
  fetchSuggestions,
  onSelect,
  onQueryChange,
  disabled = false,
  required = false,
  className,
}: AddressAutocompleteProps) {
  const listboxId = useId();
  const [query, setQuery] = useState(value ?? '');
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (value !== undefined) setQuery(value);
  }, [value]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const { run: debouncedFetch, cancel } = useDebouncedCallback((q: string) => {
    if (q.trim().length < 2) {
      setSuggestions([]);
      setLoading(false);
      return;
    }
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    void fetchSuggestions(q.trim(), controller.signal)
      .then((results) => {
        if (!controller.signal.aborted) {
          setSuggestions(results);
          setActiveIndex(results.length > 0 ? 0 : -1);
          setOpen(true);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setSuggestions([]);
          setLoading(false);
        }
      });
  }, 250);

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
      {({ id: controlId, describedBy, invalid }) => (
        <div className="relative">
          <div
            className={cn(
              'flex min-h-control-md items-center gap-2 rounded-md border bg-surface px-3 shadow-input-inner',
              invalid
                ? 'border-danger-solid focus-within:border-danger-solid focus-within:ring-[3px] focus-within:ring-danger-solid/20'
                : 'border-border hover:border-border-strong focus-within:border-brand focus-within:ring-[3px] focus-within:ring-brand/20',
              disabled && 'bg-surface-2 opacity-75',
            )}
          >
            <MapPin className="h-4 w-4 shrink-0 text-text-3" strokeWidth={1.5} aria-hidden="true" />
            <input
              id={controlId}
              type="text"
              role="combobox"
              aria-expanded={open && suggestions.length > 0}
              aria-controls={listboxId}
              aria-autocomplete="list"
              aria-activedescendant={
                activeIndex >= 0 && suggestions[activeIndex]
                  ? `${listboxId}-opt-${suggestions[activeIndex].id}`
                  : undefined
              }
              aria-invalid={invalid || undefined}
              aria-describedby={describedBy}
              autoComplete="street-address"
              disabled={disabled}
              placeholder={placeholder}
              value={query}
              onChange={(event) => {
                const next = event.target.value;
                setQuery(next);
                onQueryChange?.(next);
                if (next.trim().length < 2) {
                  cancel();
                  setSuggestions([]);
                  setOpen(false);
                } else {
                  debouncedFetch(next);
                }
              }}
              onKeyDown={(event) => {
                if (!open || suggestions.length === 0) return;
                if (event.key === 'ArrowDown') {
                  event.preventDefault();
                  setActiveIndex((prev) => (prev + 1) % suggestions.length);
                } else if (event.key === 'ArrowUp') {
                  event.preventDefault();
                  setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
                } else if (event.key === 'Enter' && activeIndex >= 0) {
                  event.preventDefault();
                  const picked = suggestions[activeIndex];
                  if (picked) {
                    setQuery(picked.label);
                    onSelect(picked);
                    setOpen(false);
                  }
                } else if (event.key === 'Escape') {
                  setOpen(false);
                }
              }}
              onBlur={() => {
                setTimeout(() => {
                  setOpen(false);
                }, 150);
              }}
              className="w-full min-w-0 bg-transparent text-md text-text placeholder:text-text-3 focus:outline-none sm:text-sm"
            />
            {loading ? <Spinner size="xs" label="Loading address suggestions" /> : null}
          </div>

          {open && suggestions.length > 0 ? (
            <div
              id={listboxId}
              role="listbox"
              className="absolute z-50 mt-1.5 max-h-60 w-full overflow-y-auto rounded-lg border border-border bg-surface p-1 shadow-e4"
            >
              {suggestions.map((item, index) => {
                const isActive = index === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    id={`${listboxId}-opt-${item.id}`}
                    role="option"
                    aria-selected={isActive}
                    onMouseDown={(event) => {
                      event.preventDefault();
                      setQuery(item.label);
                      onSelect(item);
                      setOpen(false);
                    }}
                    className={cn(
                      'block w-full cursor-pointer rounded-sm px-2.5 py-2 text-start text-sm',
                      isActive ? 'bg-overlay-hover text-text' : 'text-text-2',
                    )}
                  >
                    <span className="block font-medium text-text">{item.street}</span>
                    <span className="block text-xs text-text-3">
                      {item.city}, {item.region} {item.postalCode} · {item.country}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>
      )}
    </Field>
  );
}
