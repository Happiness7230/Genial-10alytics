import { X } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Field } from '@/components/ui/Field';
import { useControllableState } from '@/hooks/useControllableState';
import { cn } from '@/lib/cn';

export interface TagInputProps {
  id?: string;
  label?: ReactNode;
  helperText?: ReactNode;
  error?: string | undefined;
  value?: string[] | undefined;
  defaultValue?: string[];
  onChange?: (tags: string[]) => void;
  placeholder?: string;
  maxTags?: number;
  maxTagLength?: number;
  allowDuplicates?: boolean;
  disabled?: boolean;
  required?: boolean;
  className?: string;
}

export function TagInput({
  id,
  label,
  helperText,
  error,
  value,
  defaultValue = [],
  onChange,
  placeholder = 'Add tag and press Enter...',
  maxTags = 20,
  maxTagLength = 32,
  allowDuplicates = false,
  disabled = false,
  required = false,
  className,
}: TagInputProps) {
  const [tags, setTags] = useControllableState({
    value,
    defaultValue,
    onChange,
  });
  const [draft, setDraft] = useState('');

  const addTag = (raw: string) => {
    const cleaned = raw.trim().slice(0, maxTagLength);
    if (!cleaned || disabled) return;
    if (tags.length >= maxTags) return;
    if (!allowDuplicates && tags.some((t) => t.toLowerCase() === cleaned.toLowerCase())) {
      setDraft('');
      return;
    }
    setTags([...tags, cleaned]);
    setDraft('');
  };

  const removeAt = (index: number) => {
    if (disabled) return;
    setTags(tags.filter((_, i) => i !== index));
  };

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
            'flex min-h-control-md flex-wrap items-center gap-1.5 rounded-md border bg-surface px-2.5 py-1.5 shadow-input-inner transition-[border-color,box-shadow] duration-fast',
            invalid
              ? 'border-danger-solid focus-within:border-danger-solid focus-within:ring-[3px] focus-within:ring-danger-solid/20'
              : 'border-border hover:border-border-strong focus-within:border-brand focus-within:ring-[3px] focus-within:ring-brand/20',
            disabled && 'cursor-not-allowed bg-surface-2 opacity-75',
          )}
        >
          {tags.map((tag, index) => (
            <span
              key={`${tag}-${index}`}
              className="inline-flex h-6 items-center gap-1 rounded-sm border border-border bg-surface-2 ps-2 pe-1 text-xs font-medium text-text"
            >
              <span>{tag}</span>
              <button
                type="button"
                disabled={disabled}
                aria-label={`Remove ${tag}`}
                onClick={() => {
                  removeAt(index);
                }}
                className="inline-flex h-4 w-4 items-center justify-center rounded-xs text-text-3 transition-colors hover:bg-overlay-hover hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]"
              >
                <X className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </span>
          ))}

          <input
            id={controlId}
            type="text"
            value={draft}
            disabled={disabled || tags.length >= maxTags}
            placeholder={tags.length >= maxTags ? `Max ${maxTags} tags` : placeholder}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            onChange={(event) => {
              const val = event.target.value;
              if (val.endsWith(',')) {
                addTag(val.slice(0, -1));
              } else {
                setDraft(val);
              }
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ',') {
                event.preventDefault();
                addTag(draft);
              } else if (event.key === 'Backspace' && draft === '' && tags.length > 0) {
                event.preventDefault();
                removeAt(tags.length - 1);
              }
            }}
            onBlur={() => {
              if (draft.trim().length > 0) {
                addTag(draft);
              }
            }}
            className="min-w-[120px] flex-1 bg-transparent text-md text-text placeholder:text-text-3 focus:outline-none disabled:cursor-not-allowed sm:text-sm"
          />
        </div>
      )}
    </Field>
  );
}
