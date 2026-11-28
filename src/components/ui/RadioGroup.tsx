import * as RadixRadioGroup from '@radix-ui/react-radio-group';
import { useId, type ReactNode } from 'react';
import { Field } from '@/components/ui/Field';
import { cn } from '@/lib/cn';

export interface RadioOption {
  value: string;
  label: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
}

export interface RadioGroupProps {
  id?: string;
  label?: ReactNode;
  helperText?: ReactNode;
  error?: string | undefined;
  options: readonly RadioOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  orientation?: 'vertical' | 'horizontal';
  disabled?: boolean;
  required?: boolean;
  name?: string;
  className?: string;
}

export function RadioGroup({
  id,
  label,
  helperText,
  error,
  options,
  value,
  defaultValue,
  onValueChange,
  orientation = 'vertical',
  disabled = false,
  required = false,
  name,
  className,
}: RadioGroupProps) {
  const baseId = useId();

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
      {({ describedBy, invalid }) => (
        <RadixRadioGroup.Root
          value={value}
          defaultValue={defaultValue}
          onValueChange={onValueChange}
          disabled={disabled}
          required={required}
          name={name}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className={cn(
            'flex gap-3',
            orientation === 'vertical' ? 'flex-col' : 'flex-row flex-wrap gap-5',
          )}
        >
          {options.map((option) => {
            const itemId = `${baseId}-${option.value}`;
            const itemDisabled = disabled || Boolean(option.disabled);
            return (
              <div key={option.value} className="inline-flex items-start gap-2.5">
                <RadixRadioGroup.Item
                  id={itemId}
                  value={option.value}
                  disabled={itemDisabled}
                  className={cn(
                    'relative mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border bg-surface transition-colors duration-fast',
                    "before:absolute before:-inset-3 before:content-[''] sm:before:-inset-1.5",
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
                    'disabled:cursor-not-allowed disabled:opacity-50',
                    'data-[state=checked]:border-brand data-[state=checked]:bg-brand',
                    invalid ? 'border-danger-solid' : 'border-border-strong hover:border-text-2',
                  )}
                >
                  <RadixRadioGroup.Indicator className="flex items-center justify-center">
                    <span className="h-1.5 w-1.5 rounded-full bg-brand-foreground transition-transform duration-fast" />
                  </RadixRadioGroup.Indicator>
                </RadixRadioGroup.Item>

                <label
                  htmlFor={itemId}
                  className={cn(
                    'flex select-none flex-col gap-0.5 pt-0.5 text-sm leading-tight',
                    itemDisabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
                  )}
                >
                  <span className="font-medium text-text">{option.label}</span>
                  {option.description ? (
                    <span className="text-xs text-text-3">{option.description}</span>
                  ) : null}
                </label>
              </div>
            );
          })}
        </RadixRadioGroup.Root>
      )}
    </Field>
  );
}
