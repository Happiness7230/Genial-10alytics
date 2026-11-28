import * as RadixSlider from '@radix-ui/react-slider';
import { useState, type ReactNode } from 'react';
import { Field } from '@/components/ui/Field';
import { useControllableState } from '@/hooks/useControllableState';
import { cn } from '@/lib/cn';

export interface SliderMark {
  value: number;
  label?: string;
}

export interface SliderProps {
  id?: string;
  label?: ReactNode;
  helperText?: ReactNode;
  error?: string | undefined;
  value?: number[] | undefined;
  defaultValue?: number[];
  onValueChange?: (value: number[]) => void;
  min?: number;
  max?: number;
  step?: number;
  marks?: readonly SliderMark[];
  formatValue?: (val: number) => string;
  showTooltip?: boolean;
  disabled?: boolean;
  className?: string;
}

export function Slider({
  id,
  label,
  helperText,
  error,
  value,
  defaultValue = [50],
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  marks,
  formatValue = (v) => String(v),
  showTooltip = true,
  disabled = false,
  className,
}: SliderProps) {
  const [values, setValues] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const [dragging, setDragging] = useState(false);

  return (
    <Field
      id={id}
      label={label}
      hint={
        <span className="font-mono tabular-nums text-text-2">
          {values.map(formatValue).join(' – ')}
        </span>
      }
      helperText={helperText}
      error={error}
      disabled={disabled}
      className={className}
    >
      {({ id: controlId, describedBy }) => (
        <div className="pt-2 pb-1">
          <RadixSlider.Root
            id={controlId}
            value={values}
            onValueChange={setValues}
            onPointerDown={() => {
              setDragging(true);
            }}
            onPointerUp={() => {
              setDragging(false);
            }}
            min={min}
            max={max}
            step={step}
            disabled={disabled}
            aria-describedby={describedBy}
            className={cn(
              'relative flex h-6 w-full touch-none select-none items-center',
              disabled && 'cursor-not-allowed opacity-50',
            )}
          >
            <RadixSlider.Track className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-surface-3">
              <RadixSlider.Range className="absolute h-full rounded-full bg-brand" />
            </RadixSlider.Track>

            {values.map((thumbVal, idx) => (
              <RadixSlider.Thumb
                key={idx}
                aria-label={values.length > 1 ? `Thumb ${idx + 1}` : undefined}
                className="group relative block h-4 w-4 rounded-full border border-brand-600 bg-surface shadow-e2 transition-transform duration-instant hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
              >
                {showTooltip && dragging ? (
                  <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-sm border border-border bg-surface px-1.5 py-0.5 font-mono text-caption tabular-nums text-text shadow-e3">
                    {formatValue(thumbVal)}
                  </span>
                ) : null}
              </RadixSlider.Thumb>
            ))}
          </RadixSlider.Root>

          {marks && marks.length > 0 ? (
            <div className="relative mt-1.5 flex justify-between text-caption text-text-3">
              {marks.map((mark) => (
                <span key={mark.value} className="font-mono tabular-nums">
                  {mark.label ?? mark.value}
                </span>
              ))}
            </div>
          ) : null}
        </div>
      )}
    </Field>
  );
}
