import { AlertTriangle, Check } from 'lucide-react';
import { useMemo, useState, type ReactNode } from 'react';
import { Field } from '@/components/ui/Field';
import { useControllableState } from '@/hooks/useControllableState';
import { cn } from '@/lib/cn';
import {
  ACCENT_PRESETS,
  DEFAULT_BRAND_HEX,
  formatOklch,
  hexToOklch,
  isValidHex,
  validateAccentContrast,
} from '@/lib/color';

export interface ColorPickerProps {
  id?: string;
  label?: ReactNode;
  helperText?: ReactNode;
  error?: string | undefined;
  value?: string | undefined;
  defaultValue?: string;
  onChange?: (hex: string) => void;
  presets?: readonly { label: string; hex: string }[];
  showContrastWarning?: boolean;
  disabled?: boolean;
  className?: string;
}

export function ColorPicker({
  id,
  label = 'Color',
  helperText,
  error,
  value,
  defaultValue = DEFAULT_BRAND_HEX,
  onChange,
  presets = ACCENT_PRESETS,
  showContrastWarning = true,
  disabled = false,
  className,
}: ColorPickerProps) {
  const [hex, setHex] = useControllableState({
    value,
    defaultValue,
    onChange,
  });
  const [draft, setDraft] = useState(hex);

  const valid = isValidHex(hex);
  const contrastReport = useMemo(
    () => (valid ? validateAccentContrast(hex) : null),
    [hex, valid],
  );
  const oklchLabel = useMemo(() => (valid ? formatOklch(hexToOklch(hex)) : 'Invalid'), [hex, valid]);

  return (
    <Field
      id={id}
      label={label}
      helperText={helperText}
      error={error}
      disabled={disabled}
      className={className}
    >
      {({ id: controlId, describedBy, invalid }) => (
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            {presets.map((preset) => {
              const selected = valid && preset.hex.toUpperCase() === hex.toUpperCase();
              return (
                <button
                  key={preset.hex}
                  type="button"
                  disabled={disabled}
                  aria-label={`Select ${preset.label} (${preset.hex})`}
                  aria-pressed={selected}
                  onClick={() => {
                    setHex(preset.hex);
                    setDraft(preset.hex);
                  }}
                  style={{ backgroundColor: preset.hex }}
                  className={cn(
                    'inline-flex h-7 w-7 items-center justify-center rounded-full border border-black/15 transition-transform duration-fast hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:pointer-events-none disabled:opacity-50',
                  )}
                >
                  {selected ? (
                    <Check className="h-3.5 w-3.5 text-white drop-shadow-sm" strokeWidth={2.25} aria-hidden="true" />
                  ) : null}
                </button>
              );
            })}
          </div>

          <div
            className={cn(
              'flex min-h-control-md items-center gap-2 rounded-md border bg-surface px-2.5 shadow-input-inner',
              invalid ? 'border-danger-solid' : 'border-border focus-within:border-brand focus-within:ring-[3px] focus-within:ring-brand/20',
              disabled && 'bg-surface-2 opacity-75',
            )}
          >
            <input
              type="color"
              disabled={disabled}
              aria-label="Color swatch selector"
              value={valid ? hex : DEFAULT_BRAND_HEX}
              onChange={(event) => {
                const next = event.target.value.toUpperCase();
                setHex(next);
                setDraft(next);
              }}
              className="h-6 w-6 shrink-0 cursor-pointer rounded-xs border border-border bg-transparent p-0"
            />

            <input
              id={controlId}
              type="text"
              disabled={disabled}
              aria-invalid={invalid || undefined}
              aria-describedby={describedBy}
              value={draft}
              onChange={(event) => {
                const next = event.target.value.toUpperCase();
                setDraft(next);
                if (isValidHex(next)) {
                  setHex(next);
                }
              }}
              onBlur={() => {
                if (!isValidHex(draft)) {
                  setDraft(hex);
                }
              }}
              placeholder="#5E6AD2"
              className="w-24 bg-transparent font-mono text-sm text-text focus:outline-none"
            />

            <span className="ms-auto hidden font-mono text-caption text-text-3 sm:inline">
              {oklchLabel}
            </span>
          </div>

          {showContrastWarning && contrastReport && !contrastReport.passesAll ? (
            <div
              role="status"
              className="flex items-start gap-2 rounded-md border border-warning-border bg-warning-subtle px-3 py-2 text-xs text-warning-text"
            >
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>{contrastReport.warnings[0]}</span>
            </div>
          ) : null}
        </div>
      )}
    </Field>
  );
}
