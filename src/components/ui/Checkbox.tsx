import * as RadixCheckbox from '@radix-ui/react-checkbox';
import { Minus } from 'lucide-react';
import { m } from 'motion/react';
import { useId, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { DURATION_S, EASING } from '@/lib/motion';

export type CheckedState = boolean | 'indeterminate';

export interface CheckboxProps {
  id?: string | undefined;
  'aria-label'?: string | undefined;
  'aria-labelledby'?: string | undefined;
  checked?: CheckedState | undefined;
  defaultChecked?: CheckedState | undefined;
  onCheckedChange?: ((checked: CheckedState) => void) | undefined;
  label?: ReactNode | undefined;
  description?: ReactNode | undefined;
  disabled?: boolean | undefined;
  required?: boolean | undefined;
  error?: boolean | undefined;
  name?: string | undefined;
  value?: string | undefined;
  className?: string | undefined;
}

export function Checkbox({
  id,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  checked,
  defaultChecked,
  onCheckedChange,
  label,
  description,
  disabled = false,
  required = false,
  error = false,
  name,
  value,
  className,
}: CheckboxProps) {
  const autoId = useId();
  const controlId = id ?? autoId;

  return (
    <div className={cn('inline-flex items-start gap-2.5', className)}>
      <RadixCheckbox.Root
        id={controlId}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        checked={checked}
        defaultChecked={defaultChecked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        required={required}
        name={name}
        value={value}
        aria-invalid={error || undefined}
        className={cn(
          'relative mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-xs border transition-[background-color,border-color,box-shadow] duration-fast pointer:coarse:h-5 pointer:coarse:w-5',
          "before:absolute before:-inset-3 before:content-[''] sm:before:-inset-1.5",
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
          'disabled:cursor-not-allowed disabled:opacity-50',
          'data-[state=checked]:border-brand data-[state=checked]:bg-brand data-[state=checked]:text-brand-foreground',
          'data-[state=indeterminate]:border-brand data-[state=indeterminate]:bg-brand data-[state=indeterminate]:text-brand-foreground',
          error
            ? 'border-danger-solid bg-surface'
            : 'border-border-strong bg-surface hover:border-text-2',
        )}
      >
        <RadixCheckbox.Indicator className="flex items-center justify-center text-current">
          {checked === 'indeterminate' ? (
            <Minus className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
          ) : (
            <svg viewBox="0 0 12 12" fill="none" className="h-3 w-3" aria-hidden="true">
              <m.path
                d="M2.5 6.2L5 8.7L9.5 3.5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: DURATION_S.fast, ease: EASING.out }}
              />
            </svg>
          )}
        </RadixCheckbox.Indicator>
      </RadixCheckbox.Root>

      {label || description ? (
        <label
          htmlFor={controlId}
          className={cn(
            'flex select-none flex-col gap-0.5 pt-0.5 text-sm leading-tight',
            disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
          )}
        >
          {label ? <span className="font-medium text-text">{label}</span> : null}
          {description ? <span className="text-xs text-text-3">{description}</span> : null}
        </label>
      ) : null}
    </div>
  );
}
