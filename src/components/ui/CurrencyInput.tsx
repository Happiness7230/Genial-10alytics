import { useMemo, useState, type ReactNode } from 'react';
import { Input } from '@/components/ui/Input';
import { useControllableState } from '@/hooks/useControllableState';

export interface CurrencyInputProps {
  id?: string;
  label?: ReactNode;
  helperText?: ReactNode;
  error?: string | undefined;
  /** Integer minor units (e.g. 1250 = $12.50 for USD) */
  value?: number | undefined;
  defaultValue?: number;
  onChange?: (minorUnits: number) => void;
  currency?: string;
  locale?: string;
  minorUnitDigits?: number;
  min?: number;
  max?: number;
  disabled?: boolean;
  required?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function CurrencyInput({
  id,
  label,
  helperText,
  error,
  value,
  defaultValue = 0,
  onChange,
  currency = 'USD',
  locale = 'en-US',
  minorUnitDigits = 2,
  min = 0,
  max = Number.MAX_SAFE_INTEGER,
  disabled = false,
  required = false,
  size = 'md',
  className,
}: CurrencyInputProps) {
  const [minorUnits, setMinorUnits] = useControllableState({
    value,
    defaultValue,
    onChange,
  });
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState('');

  const divisor = 10 ** minorUnitDigits;

  const currencySymbol = useMemo(() => {
    try {
      const parts = new Intl.NumberFormat(locale, {
        style: 'currency',
        currency,
      }).formatToParts(0);
      return parts.find((part) => part.type === 'currency')?.value ?? currency;
    } catch {
      return currency;
    }
  }, [currency, locale]);

  const formattedDisplay = useMemo(() => {
    try {
      return new Intl.NumberFormat(locale, {
        minimumFractionDigits: minorUnitDigits,
        maximumFractionDigits: minorUnitDigits,
      }).format(minorUnits / divisor);
    } catch {
      return (minorUnits / divisor).toFixed(minorUnitDigits);
    }
  }, [divisor, locale, minorUnitDigits, minorUnits]);

  const commitDraft = (raw: string) => {
    const cleaned = raw.replace(/[^0-9.-]/g, '');
    const parsed = Number.parseFloat(cleaned);
    if (Number.isNaN(parsed)) return;
    const nextMinor = Math.min(max, Math.max(min, Math.round(parsed * divisor)));
    setMinorUnits(nextMinor);
  };

  return (
    <Input
      id={id}
      label={label}
      helperText={helperText}
      error={error}
      required={required}
      disabled={disabled}
      size={size}
      containerClassName={className}
      inputMode="decimal"
      prefix={<span className="font-mono text-xs font-medium text-text-2">{currencySymbol}</span>}
      suffix={<span className="font-mono text-caption text-text-3">{currency}</span>}
      value={focused ? draft : formattedDisplay}
      className="font-mono tabular-nums"
      onFocus={() => {
        setFocused(true);
        setDraft((minorUnits / divisor).toFixed(minorUnitDigits));
      }}
      onBlur={() => {
        commitDraft(draft);
        setFocused(false);
      }}
      onChange={(event) => {
        const nextDraft = event.target.value;
        setDraft(nextDraft);
        commitDraft(nextDraft);
      }}
    />
  );
}
