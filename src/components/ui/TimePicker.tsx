import * as Popover from '@radix-ui/react-popover';
import { Clock } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Field } from '@/components/ui/Field';
import { useControllableState } from '@/hooks/useControllableState';
import { cn } from '@/lib/cn';

export interface TimePickerProps {
  id?: string;
  label?: ReactNode;
  helperText?: ReactNode;
  error?: string | undefined;
  /** 24h HH:MM string */
  value?: string | undefined;
  defaultValue?: string;
  onChange?: (time24: string) => void;
  minuteStep?: number;
  disabled?: boolean;
  className?: string;
}

export function TimePicker({
  id,
  label = 'Time',
  helperText,
  error,
  value,
  defaultValue = '09:00',
  onChange,
  minuteStep = 15,
  disabled = false,
  className,
}: TimePickerProps) {
  const [open, setOpen] = useState(false);
  const [time, setTime] = useControllableState({
    value,
    defaultValue,
    onChange,
  });

  const [hoursStr, minsStr] = time.split(':');
  const currentHour = Number.parseInt(hoursStr ?? '9', 10) || 0;
  const currentMin = Number.parseInt(minsStr ?? '0', 10) || 0;

  const hours = Array.from({ length: 24 }, (_, i) => i);
  const minutes = Array.from({ length: Math.ceil(60 / minuteStep) }, (_, i) => i * minuteStep).filter(
    (m) => m < 60,
  );

  const setParts = (h: number, m: number) => {
    const formatted = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    setTime(formatted);
  };

  return (
    <Field id={id} label={label} helperText={helperText} error={error} disabled={disabled} className={className}>
      {({ id: controlId, describedBy, invalid }) => (
        <Popover.Root open={open} onOpenChange={setOpen}>
          <div
            className={cn(
              'flex min-h-control-md items-center gap-2 rounded-md border bg-surface px-3 shadow-input-inner',
              invalid ? 'border-danger-solid' : 'border-border focus-within:border-brand focus-within:ring-[3px] focus-within:ring-brand/20',
              disabled && 'bg-surface-2 opacity-75',
            )}
          >
            <input
              id={controlId}
              type="text"
              inputMode="numeric"
              placeholder="HH:MM"
              disabled={disabled}
              aria-invalid={invalid || undefined}
              aria-describedby={describedBy}
              value={time}
              onChange={(event) => {
                const val = event.target.value;
                setTime(val);
              }}
              onBlur={() => {
                if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
                  setTime('09:00');
                }
              }}
              className="w-full min-w-0 bg-transparent font-mono text-md tabular-nums text-text focus:outline-none sm:text-sm"
            />
            <Popover.Trigger asChild>
              <button
                type="button"
                disabled={disabled}
                aria-label="Choose time"
                className="inline-flex h-6 w-6 items-center justify-center rounded-xs text-text-3 hover:bg-overlay-hover hover:text-text"
              >
                <Clock className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </Popover.Trigger>
          </div>
          <Popover.Portal>
            <Popover.Content
              align="end"
              sideOffset={6}
              className="z-50 flex gap-2 rounded-lg border border-border bg-surface p-2 shadow-e4"
            >
              <div className="max-h-48 w-14 overflow-y-auto">
                {hours.map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => {
                      setParts(h, currentMin);
                    }}
                    className={cn(
                      'block w-full rounded-sm py-1 text-center font-mono text-xs tabular-nums',
                      h === currentHour ? 'bg-brand text-brand-foreground' : 'hover:bg-overlay-hover',
                    )}
                  >
                    {String(h).padStart(2, '0')}
                  </button>
                ))}
              </div>
              <div className="max-h-48 w-14 overflow-y-auto border-s border-border-subtle ps-2">
                {minutes.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setParts(currentHour, m);
                      setOpen(false);
                    }}
                    className={cn(
                      'block w-full rounded-sm py-1 text-center font-mono text-xs tabular-nums',
                      m === currentMin ? 'bg-brand text-brand-foreground' : 'hover:bg-overlay-hover',
                    )}
                  >
                    {String(m).padStart(2, '0')}
                  </button>
                ))}
              </div>
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>
      )}
    </Field>
  );
}
