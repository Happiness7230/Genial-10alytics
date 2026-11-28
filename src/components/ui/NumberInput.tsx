import { Minus, Plus } from 'lucide-react';
import { useCallback, useEffect, useRef, type ReactNode } from 'react';
import { Field } from '@/components/ui/Field';
import { useControllableState } from '@/hooks/useControllableState';
import { cn } from '@/lib/cn';

export interface NumberInputProps {
  id?: string;
  label?: ReactNode;
  helperText?: ReactNode;
  error?: string | undefined;
  value?: number | undefined;
  defaultValue?: number;
  onChange?: (next: number) => void;
  min?: number;
  max?: number;
  step?: number;
  precision?: number;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'min-h-control-sm text-xs',
  md: 'min-h-control-md text-md sm:text-sm',
  lg: 'min-h-control-lg text-md',
} as const;

export function NumberInput({
  id,
  label,
  helperText,
  error,
  value,
  defaultValue = 0,
  onChange,
  min = Number.NEGATIVE_INFINITY,
  max = Number.POSITIVE_INFINITY,
  step = 1,
  precision = 0,
  disabled = false,
  readOnly = false,
  required = false,
  size = 'md',
  className,
}: NumberInputProps) {
  const [current, setCurrent] = useControllableState({
    value,
    defaultValue,
    onChange,
  });

  const holdTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const holdIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const currentRef = useRef(current);
  currentRef.current = current;

  const clampValue = useCallback(
    (num: number): number => {
      const clamped = Math.min(max, Math.max(min, num));
      const factor = 10 ** precision;
      return Math.round(clamped * factor) / factor;
    },
    [max, min, precision],
  );

  const stepBy = useCallback(
    (delta: number) => {
      if (disabled || readOnly) return;
      setCurrent(clampValue(currentRef.current + delta));
    },
    [clampValue, disabled, readOnly, setCurrent],
  );

  const stopHold = useCallback(() => {
    if (holdTimeoutRef.current !== null) {
      clearTimeout(holdTimeoutRef.current);
      holdTimeoutRef.current = null;
    }
    if (holdIntervalRef.current !== null) {
      clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }
  }, []);

  useEffect(() => stopHold, [stopHold]);

  const startHold = useCallback(
    (delta: number) => {
      if (disabled || readOnly) return;
      stepBy(delta);
      stopHold();
      holdTimeoutRef.current = setTimeout(() => {
        holdIntervalRef.current = setInterval(() => {
          stepBy(delta);
        }, 70);
      }, 360);
    },
    [disabled, readOnly, stepBy, stopHold],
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
      {({ id: controlId, describedBy, invalid }) => (
        <div
          className={cn(
            'inline-flex w-full items-stretch overflow-hidden rounded-md border bg-surface shadow-input-inner transition-[border-color,box-shadow] duration-fast',
            SIZE_CLASSES[size],
            invalid
              ? 'border-danger-solid focus-within:border-danger-solid focus-within:ring-[3px] focus-within:ring-danger-solid/20'
              : 'border-border hover:border-border-strong focus-within:border-brand focus-within:ring-[3px] focus-within:ring-brand/20',
            disabled && 'bg-surface-2 opacity-75',
          )}
        >
          <button
            type="button"
            tabIndex={-1}
            aria-label="Decrease value"
            disabled={disabled || readOnly || current <= min}
            onPointerDown={() => {
              startHold(-step);
            }}
            onPointerUp={stopHold}
            onPointerLeave={stopHold}
            onPointerCancel={stopHold}
            className="inline-flex w-9 shrink-0 items-center justify-center border-e border-border text-text-2 transition-colors hover:bg-overlay-hover hover:text-text disabled:pointer-events-none disabled:opacity-40"
          >
            <Minus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          </button>

          <input
            id={controlId}
            type="text"
            inputMode={precision > 0 ? 'decimal' : 'numeric'}
            role="spinbutton"
            aria-valuemin={Number.isFinite(min) ? min : undefined}
            aria-valuemax={Number.isFinite(max) ? max : undefined}
            aria-valuenow={current}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            disabled={disabled}
            readOnly={readOnly}
            value={current.toFixed(precision)}
            onWheel={(event) => {
              // Explicitly prevent accidental scroll wheel changes
              event.currentTarget.blur();
            }}
            onKeyDown={(event) => {
              const multiplier = event.shiftKey ? 10 : 1;
              if (event.key === 'ArrowUp') {
                event.preventDefault();
                stepBy(step * multiplier);
              } else if (event.key === 'ArrowDown') {
                event.preventDefault();
                stepBy(-step * multiplier);
              }
            }}
            onChange={(event) => {
              const parsed = Number.parseFloat(event.target.value);
              if (!Number.isNaN(parsed)) {
                setCurrent(clampValue(parsed));
              }
            }}
            className="w-full min-w-0 bg-transparent px-3 text-center font-mono tabular-nums text-text focus:outline-none disabled:cursor-not-allowed disabled:text-text-disabled"
          />

          <button
            type="button"
            tabIndex={-1}
            aria-label="Increase value"
            disabled={disabled || readOnly || current >= max}
            onPointerDown={() => {
              startHold(step);
            }}
            onPointerUp={stopHold}
            onPointerLeave={stopHold}
            onPointerCancel={stopHold}
            className="inline-flex w-9 shrink-0 items-center justify-center border-s border-border text-text-2 transition-colors hover:bg-overlay-hover hover:text-text disabled:pointer-events-none disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      )}
    </Field>
  );
}
