import { AlertCircle } from 'lucide-react';
import { useId, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface FieldProps {
  id?: string | undefined;
  label?: ReactNode | undefined;
  htmlFor?: string | undefined;
  required?: boolean | undefined;
  hint?: ReactNode | undefined;
  helperText?: ReactNode | undefined;
  error?: string | undefined;
  disabled?: boolean | undefined;
  className?: string | undefined;
  children: (ariaProps: {
    id: string;
    describedBy: string | undefined;
    invalid: boolean;
  }) => ReactNode;
}

export function Field({
  id,
  label,
  htmlFor,
  required = false,
  hint,
  helperText,
  error,
  disabled = false,
  className,
  children,
}: FieldProps) {
  const autoId = useId();
  const controlId = htmlFor ?? id ?? autoId;
  const helperId = `${controlId}-helper`;
  const errorId = `${controlId}-error`;
  const hasError = Boolean(error && error.trim().length > 0);

  const describedByParts: string[] = [];
  if (hasError) describedByParts.push(errorId);
  if (helperText) describedByParts.push(helperId);
  const describedBy = describedByParts.length > 0 ? describedByParts.join(' ') : undefined;

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label || hint ? (
        <div className="flex items-baseline justify-between gap-2">
          {label ? (
            <label
              htmlFor={controlId}
              className={cn(
                'text-sm font-medium text-text',
                disabled && 'text-text-disabled cursor-not-allowed',
              )}
            >
              <span>{label}</span>
              {required ? (
                <span aria-hidden="true" className="ms-0.5 text-danger-text">
                  *
                </span>
              ) : null}
            </label>
          ) : (
            <span />
          )}
          {hint ? <span className="text-xs text-text-3">{hint}</span> : null}
        </div>
      ) : null}

      {children({
        id: controlId,
        describedBy,
        invalid: hasError,
      })}

      {hasError ? (
        <p
          id={errorId}
          role="alert"
          className="flex items-start gap-1.5 text-xs font-medium text-danger-text"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : null}

      {helperText && !hasError ? (
        <p id={helperId} className="text-xs text-text-3">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
