import { Star } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Field } from '@/components/ui/Field';
import { useControllableState } from '@/hooks/useControllableState';
import { cn } from '@/lib/cn';

export interface RatingProps {
  id?: string;
  label?: ReactNode;
  helperText?: ReactNode;
  error?: string | undefined;
  value?: number | undefined;
  defaultValue?: number;
  onChange?: (rating: number) => void;
  max?: number;
  allowHalf?: boolean;
  clearable?: boolean;
  readOnly?: boolean;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const STAR_SIZES = {
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-6 w-6',
} as const;

export function Rating({
  id,
  label,
  helperText,
  error,
  value,
  defaultValue = 0,
  onChange,
  max = 5,
  allowHalf = true,
  clearable = true,
  readOnly = false,
  disabled = false,
  size = 'md',
  className,
}: RatingProps) {
  const [rating, setRating] = useControllableState({
    value,
    defaultValue,
    onChange,
  });
  const [hoverValue, setHoverValue] = useState<number | null>(null);

  const displayed = hoverValue ?? rating;
  const step = allowHalf ? 0.5 : 1;
  const interactive = !readOnly && !disabled;

  const commitValue = (next: number) => {
    if (!interactive) return;
    if (clearable && next === rating) {
      setRating(0);
    } else {
      setRating(Math.min(max, Math.max(0, next)));
    }
  };

  return (
    <Field id={id} label={label} helperText={helperText} error={error} disabled={disabled} className={className}>
      {({ id: controlId, describedBy }) => (
        <div
          id={controlId}
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-label={typeof label === 'string' ? label : 'Rating'}
          aria-valuemin={0}
          aria-valuemax={max}
          aria-valuenow={rating}
          aria-valuetext={`${rating} out of ${max} stars`}
          aria-readonly={readOnly || undefined}
          aria-disabled={disabled || undefined}
          aria-describedby={describedBy}
          onMouseLeave={() => {
            setHoverValue(null);
          }}
          onKeyDown={(event) => {
            if (!interactive) return;
            if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
              event.preventDefault();
              setRating(Math.min(max, rating + step));
            } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
              event.preventDefault();
              setRating(Math.max(0, rating - step));
            } else if (event.key === 'Home') {
              event.preventDefault();
              setRating(0);
            } else if (event.key === 'End') {
              event.preventDefault();
              setRating(max);
            }
          }}
          className={cn(
            'inline-flex items-center gap-1 rounded-md py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]',
            disabled && 'cursor-not-allowed opacity-50',
          )}
        >
          {Array.from({ length: max }, (_, idx) => {
            const starNumber = idx + 1;
            const fillRatio = Math.min(1, Math.max(0, displayed - idx));
            return (
              <span
                key={starNumber}
                className={cn(
                  'relative inline-flex select-none items-center justify-center p-0.5',
                  interactive ? 'cursor-pointer' : 'cursor-default',
                )}
              >
                {allowHalf && interactive ? (
                  <>
                    <button
                      type="button"
                      tabIndex={-1}
                      aria-label={`Rate ${idx + 0.5} stars`}
                      onMouseEnter={() => {
                        setHoverValue(idx + 0.5);
                      }}
                      onClick={() => {
                        commitValue(idx + 0.5);
                      }}
                      className="absolute inset-y-0 start-0 z-10 w-1/2 bg-transparent"
                    />
                    <button
                      type="button"
                      tabIndex={-1}
                      aria-label={`Rate ${starNumber} stars`}
                      onMouseEnter={() => {
                        setHoverValue(starNumber);
                      }}
                      onClick={() => {
                        commitValue(starNumber);
                      }}
                      className="absolute inset-y-0 end-0 z-10 w-1/2 bg-transparent"
                    />
                  </>
                ) : interactive ? (
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label={`Rate ${starNumber} stars`}
                    onMouseEnter={() => {
                      setHoverValue(starNumber);
                    }}
                    onClick={() => {
                      commitValue(starNumber);
                    }}
                    className="absolute inset-0 z-10 bg-transparent"
                  />
                ) : null}

                <Star
                  className={cn(STAR_SIZES[size], 'text-border-strong')}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                {fillRatio > 0 ? (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 overflow-hidden p-0.5"
                    style={{ width: `${fillRatio * 100}%` }}
                  >
                    <Star
                      className={cn(STAR_SIZES[size], 'fill-warning-solid text-warning-solid')}
                      strokeWidth={1.5}
                    />
                  </span>
                ) : null}
              </span>
            );
          })}
          <span className="ms-1.5 font-mono text-xs tabular-nums text-text-2">{rating}</span>
        </div>
      )}
    </Field>
  );
}
