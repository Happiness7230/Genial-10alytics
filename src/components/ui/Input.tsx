import { AlertCircle, X } from 'lucide-react';
import {
  forwardRef,
  useId,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import { cn } from '@/lib/cn';

export type InputSize = 'sm' | 'md' | 'lg';

const INPUT_SIZE_CLASSES: Record<InputSize, string> = {
  sm: 'min-h-control-sm text-xs',
  md: 'min-h-control-md text-md sm:text-sm',
  lg: 'min-h-control-lg text-md',
};

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'prefix'> {
  size?: InputSize | undefined;
  label?: ReactNode | undefined;
  helperText?: ReactNode | undefined;
  error?: string | undefined;
  prefix?: ReactNode | undefined;
  suffix?: ReactNode | undefined;
  clearable?: boolean | undefined;
  onClear?: (() => void) | undefined;
  showCounter?: boolean | undefined;
  floatingLabel?: boolean | undefined;
  sensitive?: boolean | undefined;
  containerClassName?: string | undefined;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      id,
      size = 'md',
      label,
      helperText,
      error,
      prefix,
      suffix,
      clearable = false,
      onClear,
      showCounter = false,
      floatingLabel = false,
      sensitive = false,
      disabled = false,
      readOnly = false,
      required = false,
      maxLength,
      value,
      defaultValue,
      placeholder,
      className,
      containerClassName,
      onChange,
      onFocus,
      onBlur,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const helperId = `${inputId}-helper`;
    const errorId = `${inputId}-error`;
    const [focused, setFocused] = useState(false);
    const [uncontrolledLen, setUncontrolledLen] = useState(() =>
      typeof defaultValue === 'string' ? defaultValue.length : 0,
    );
    const [uncontrolledHasValue, setUncontrolledHasValue] = useState(() =>
      typeof defaultValue === 'string' ? defaultValue.length > 0 : false,
    );

    const isControlled = value !== undefined;
    const stringValue = typeof value === 'string' ? value : value !== undefined ? String(value) : '';
    const charCount = isControlled ? stringValue.length : uncontrolledLen;
    const hasValue = isControlled ? stringValue.length > 0 : uncontrolledHasValue;
    const hasError = Boolean(error && error.trim().length > 0);

    const describedByParts: string[] = [];
    if (hasError) describedByParts.push(errorId);
    if (helperText) describedByParts.push(helperId);
    const describedBy = describedByParts.length > 0 ? describedByParts.join(' ') : undefined;

    const showClear = clearable && hasValue && !disabled && !readOnly;
    const floatActive = floatingLabel && (focused || hasValue);

    return (
      <div className={cn('flex flex-col gap-1.5', containerClassName)}>
        {label && !floatingLabel ? (
          <label
            htmlFor={inputId}
            className={cn(
              'text-sm font-medium text-text',
              disabled && 'cursor-not-allowed text-text-disabled',
            )}
          >
            <span>{label}</span>
            {required ? (
              <span aria-hidden="true" className="ms-0.5 text-danger-text">
                *
              </span>
            ) : null}
          </label>
        ) : null}

        <div
          className={cn(
            'group relative flex items-center gap-2 rounded-md border bg-surface px-3 shadow-input-inner transition-[border-color,box-shadow,background-color] duration-fast ease-out',
            INPUT_SIZE_CLASSES[size],
            hasError
              ? 'border-danger-solid focus-within:border-danger-solid focus-within:ring-[3px] focus-within:ring-danger-solid/20'
              : 'border-border hover:border-border-strong focus-within:border-brand focus-within:ring-[3px] focus-within:ring-brand/20',
            disabled && 'cursor-not-allowed bg-surface-2 text-text-disabled opacity-75',
            readOnly && 'bg-surface-2',
          )}
        >
          {prefix ? (
            <span className="inline-flex shrink-0 items-center text-text-3">{prefix}</span>
          ) : null}

          <div className="relative flex min-w-0 flex-1 items-center">
            {floatingLabel && label ? (
              <label
                htmlFor={inputId}
                className={cn(
                  'pointer-events-none absolute start-0 origin-top-left transition-all duration-fast ease-out',
                  floatActive
                    ? '-translate-y-2.5 scale-[0.78] text-text-2'
                    : 'translate-y-0 scale-100 text-text-3',
                )}
              >
                {label}
              </label>
            ) : null}

            <input
              ref={ref}
              id={inputId}
              disabled={disabled}
              readOnly={readOnly}
              required={required}
              maxLength={maxLength}
              value={value}
              defaultValue={defaultValue}
              placeholder={floatingLabel ? (floatActive ? placeholder : ' ') : placeholder}
              aria-invalid={hasError || undefined}
              aria-describedby={describedBy}
              autoComplete={sensitive ? 'off' : props.autoComplete}
              spellCheck={sensitive ? false : props.spellCheck}
              data-sensitive={sensitive ? 'true' : undefined}
              onFocus={(event) => {
                setFocused(true);
                onFocus?.(event);
              }}
              onBlur={(event) => {
                setFocused(false);
                onBlur?.(event);
              }}
              onChange={(event) => {
                if (!isControlled) {
                  setUncontrolledLen(event.target.value.length);
                  setUncontrolledHasValue(event.target.value.length > 0);
                }
                onChange?.(event);
              }}
              className={cn(
                'w-full min-w-0 bg-transparent text-text placeholder:text-text-3 focus:outline-none disabled:cursor-not-allowed disabled:text-text-disabled',
                floatingLabel && 'pt-3 pb-0.5',
                className,
              )}
              {...props}
            />
          </div>

          {showClear ? (
            <button
              type="button"
              aria-label="Clear input"
              onClick={() => {
                if (!isControlled) {
                  setUncontrolledLen(0);
                  setUncontrolledHasValue(false);
                }
                onClear?.();
              }}
              className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-xs text-text-3 transition-colors duration-instant hover:bg-overlay-hover hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            </button>
          ) : null}

          {suffix ? (
            <span className="inline-flex shrink-0 items-center text-text-3">{suffix}</span>
          ) : null}
        </div>

        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            {hasError ? (
              <p
                id={errorId}
                role="alert"
                className="flex items-start gap-1.5 text-xs font-medium text-danger-text"
              >
                <AlertCircle
                  className="mt-0.5 h-3.5 w-3.5 shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>{error}</span>
              </p>
            ) : helperText ? (
              <p id={helperId} className="text-xs text-text-3">
                {helperText}
              </p>
            ) : null}
          </div>

          {showCounter ? (
            <span className="shrink-0 font-mono text-caption tabular-nums text-text-3">
              {maxLength !== undefined ? `${charCount}/${maxLength}` : charCount}
            </span>
          ) : null}
        </div>
      </div>
    );
  },
);

Input.displayName = 'Input';
