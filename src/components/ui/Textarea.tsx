import { AlertCircle } from 'lucide-react';
import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type TextareaHTMLAttributes,
} from 'react';
import { cn } from '@/lib/cn';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: ReactNode;
  helperText?: ReactNode;
  error?: string | undefined;
  autoGrow?: boolean;
  minRows?: number;
  maxRows?: number;
  showCounter?: boolean;
  sensitive?: boolean;
  containerClassName?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      id,
      label,
      helperText,
      error,
      autoGrow = true,
      minRows = 3,
      maxRows = 8,
      showCounter = false,
      sensitive = false,
      disabled = false,
      readOnly = false,
      required = false,
      maxLength,
      value,
      defaultValue,
      className,
      containerClassName,
      onChange,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const textareaId = id ?? generatedId;
    const helperId = `${textareaId}-helper`;
    const errorId = `${textareaId}-error`;
    const innerRef = useRef<HTMLTextAreaElement | null>(null);
    const [uncontrolledLen, setUncontrolledLen] = useState(() =>
      typeof defaultValue === 'string' ? defaultValue.length : 0,
    );

    const isControlled = value !== undefined;
    const charCount = isControlled
      ? typeof value === 'string'
        ? value.length
        : String(value).length
      : uncontrolledLen;
    const hasError = Boolean(error && error.trim().length > 0);

    const resize = useCallback(() => {
      const el = innerRef.current;
      if (!el || !autoGrow) return;
      el.style.height = 'auto';
      const lineHeight = Number.parseFloat(getComputedStyle(el).lineHeight) || 20;
      const minPx = minRows * lineHeight + 16;
      const maxPx = maxRows * lineHeight + 16;
      const next = Math.min(maxPx, Math.max(minPx, el.scrollHeight));
      el.style.height = `${next}px`;
    }, [autoGrow, maxRows, minRows]);

    useEffect(() => {
      resize();
    }, [resize, value]);

    const setMergedRef = useCallback(
      (node: HTMLTextAreaElement | null) => {
        innerRef.current = node;
        if (typeof ref === 'function') {
          ref(node);
        } else if (ref) {
          ref.current = node;
        }
      },
      [ref],
    );

    const describedByParts: string[] = [];
    if (hasError) describedByParts.push(errorId);
    if (helperText) describedByParts.push(helperId);
    const describedBy = describedByParts.length > 0 ? describedByParts.join(' ') : undefined;

    return (
      <div className={cn('flex flex-col gap-1.5', containerClassName)}>
        {label ? (
          <label
            htmlFor={textareaId}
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

        <textarea
          ref={setMergedRef}
          id={textareaId}
          rows={minRows}
          disabled={disabled}
          readOnly={readOnly}
          required={required}
          maxLength={maxLength}
          value={value}
          defaultValue={defaultValue}
          aria-invalid={hasError || undefined}
          aria-describedby={describedBy}
          autoComplete={sensitive ? 'off' : props.autoComplete}
          spellCheck={sensitive ? false : props.spellCheck}
          data-sensitive={sensitive ? 'true' : undefined}
          onChange={(event) => {
            if (!isControlled) {
              setUncontrolledLen(event.target.value.length);
            }
            resize();
            onChange?.(event);
          }}
          className={cn(
            'w-full rounded-md border bg-surface px-3 py-2 text-md text-text shadow-input-inner transition-[border-color,box-shadow] duration-fast ease-out placeholder:text-text-3 sm:text-sm',
            'focus:outline-none disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-text-disabled disabled:opacity-75',
            autoGrow ? 'resize-none overflow-y-auto' : 'resize-y',
            hasError
              ? 'border-danger-solid focus:border-danger-solid focus:ring-[3px] focus:ring-danger-solid/20'
              : 'border-border hover:border-border-strong focus:border-brand focus:ring-[3px] focus:ring-brand/20',
            className,
          )}
          {...props}
        />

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

Textarea.displayName = 'Textarea';
