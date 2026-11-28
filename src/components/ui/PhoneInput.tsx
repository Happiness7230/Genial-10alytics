import * as Popover from '@radix-ui/react-popover';
import { Check, ChevronDown } from 'lucide-react';
import { useMemo, useState, type ReactNode } from 'react';
import { Field } from '@/components/ui/Field';
import { useControllableState } from '@/hooks/useControllableState';
import { cn } from '@/lib/cn';
import { isValidE164, PHONE_COUNTRIES, toE164 } from '@/lib/phone';

export interface PhoneInputProps {
  id?: string;
  label?: ReactNode;
  helperText?: ReactNode;
  error?: string | undefined;
  value?: string | undefined;
  defaultValue?: string;
  defaultCountryIso?: string;
  onChange?: (e164: string, meta: { countryIso: string; valid: boolean }) => void;
  disabled?: boolean;
  required?: boolean;
  placeholder?: string;
  className?: string;
}

export function PhoneInput({
  id,
  label,
  helperText,
  error,
  value,
  defaultValue = '',
  defaultCountryIso = 'US',
  onChange,
  disabled = false,
  required = false,
  placeholder = '555 010 9988',
  className,
}: PhoneInputProps) {
  const [countryIso, setCountryIso] = useState(defaultCountryIso);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const country = useMemo(
    () => PHONE_COUNTRIES.find((c) => c.iso === countryIso) ?? PHONE_COUNTRIES[0],
    [countryIso],
  );

  const [e164Value, setE164Value] = useControllableState({
    value,
    defaultValue,
    onChange: (next) => {
      onChange?.(next, { countryIso, valid: isValidE164(next) });
    },
  });

  const nationalDisplay = useMemo(() => {
    if (!country || !e164Value) return '';
    return e164Value.startsWith(country.dialCode)
      ? e164Value.slice(country.dialCode.length)
      : e164Value.replace(/^\+/, '');
  }, [country, e164Value]);

  const filteredCountries = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return PHONE_COUNTRIES;
    return PHONE_COUNTRIES.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.iso.toLowerCase().includes(q) ||
        item.dialCode.includes(q),
    );
  }, [search]);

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
        <div
          className={cn(
            'flex min-h-control-md items-stretch rounded-md border bg-surface shadow-input-inner transition-[border-color,box-shadow] duration-fast',
            invalid
              ? 'border-danger-solid focus-within:border-danger-solid focus-within:ring-[3px] focus-within:ring-danger-solid/20'
              : 'border-border hover:border-border-strong focus-within:border-brand focus-within:ring-[3px] focus-within:ring-brand/20',
            disabled && 'bg-surface-2 opacity-75',
          )}
        >
          <Popover.Root open={open} onOpenChange={setOpen}>
            <Popover.Trigger asChild>
              <button
                type="button"
                disabled={disabled}
                aria-label="Select country dialing code"
                className="inline-flex shrink-0 items-center gap-1.5 border-e border-border px-2.5 text-sm font-medium text-text hover:bg-overlay-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)] disabled:pointer-events-none"
              >
                <span className="font-mono text-xs text-text-2">{country?.iso}</span>
                <span className="font-mono text-xs tabular-nums text-text">{country?.dialCode}</span>
                <ChevronDown className="h-3.5 w-3.5 text-text-3" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Content
                align="start"
                sideOffset={6}
                className="z-50 w-64 rounded-lg border border-border bg-surface p-1.5 shadow-e4"
              >
                <input
                  type="search"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                  }}
                  placeholder="Search country..."
                  aria-label="Search country"
                  className="mb-1.5 h-8 w-full rounded-sm border border-border bg-surface-2 px-2.5 text-xs text-text placeholder:text-text-3 focus:border-brand focus:outline-none"
                />
                <div className="max-h-52 overflow-y-auto">
                  {filteredCountries.map((item) => {
                    const selected = item.iso === country?.iso;
                    return (
                      <button
                        key={item.iso}
                        type="button"
                        onClick={() => {
                          setCountryIso(item.iso);
                          const next = toE164(item.dialCode, nationalDisplay);
                          setE164Value(next);
                          setOpen(false);
                          setSearch('');
                        }}
                        className={cn(
                          'flex w-full items-center justify-between rounded-sm px-2 py-1.5 text-start text-xs hover:bg-overlay-hover',
                          selected && 'bg-brand-subtle text-brand-text',
                        )}
                      >
                        <span className="truncate">
                          <span className="me-1.5 font-mono text-text-3">{item.iso}</span>
                          {item.name}
                        </span>
                        <span className="ms-2 flex items-center gap-1 font-mono tabular-nums text-text-2">
                          {item.dialCode}
                          {selected ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : null}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>

          <input
            id={controlId}
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            disabled={disabled}
            required={required}
            placeholder={placeholder}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            value={nationalDisplay}
            onChange={(event) => {
              const dial = country?.dialCode ?? '+1';
              setE164Value(toE164(dial, event.target.value));
            }}
            className="w-full min-w-0 bg-transparent px-3 font-mono text-md tabular-nums text-text placeholder:text-text-3 focus:outline-none disabled:cursor-not-allowed sm:text-sm"
          />
        </div>
      )}
    </Field>
  );
}
