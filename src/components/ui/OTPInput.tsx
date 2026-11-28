import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { useControllableState } from '@/hooks/useControllableState';
import { cn } from '@/lib/cn';

export interface OTPInputProps {
  id?: string;
  label?: ReactNode;
  helperText?: ReactNode;
  error?: string | undefined;
  length?: number;
  value?: string | undefined;
  defaultValue?: string;
  onChange?: (code: string) => void;
  onComplete?: (code: string) => void;
  onResend?: () => Promise<void> | void;
  resendCooldownSeconds?: number;
  disabled?: boolean;
  className?: string;
}

export function OTPInput({
  id,
  label = 'Verification code',
  helperText,
  error,
  length = 6,
  value,
  defaultValue = '',
  onChange,
  onComplete,
  onResend,
  resendCooldownSeconds = 30,
  disabled = false,
  className,
}: OTPInputProps) {
  const [code, setCode] = useControllableState({
    value,
    defaultValue,
    onChange: (next) => {
      onChange?.(next);
      if (next.length === length) {
        onComplete?.(next);
      }
    },
  });

  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => {
      setCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => {
      clearTimeout(timer);
    };
  }, [cooldown]);

  const chars = Array.from({ length }, (_, idx) => code[idx] ?? '');

  const focusIndex = useCallback(
    (index: number) => {
      const clamped = Math.min(length - 1, Math.max(0, index));
      inputsRef.current[clamped]?.focus();
      inputsRef.current[clamped]?.select();
    },
    [length],
  );

  const updateAt = useCallback(
    (index: number, rawInput: string) => {
      const digitsOnly = rawInput.replace(/\D/g, '');
      if (!digitsOnly) {
        const nextChars = [...chars];
        nextChars[index] = '';
        setCode(nextChars.join(''));
        return;
      }

      // Supports autofill or paste across slots
      const nextChars = [...chars];
      for (let offset = 0; offset < digitsOnly.length && index + offset < length; offset += 1) {
        nextChars[index + offset] = digitsOnly[offset] ?? '';
      }
      const nextCode = nextChars.join('').slice(0, length);
      setCode(nextCode);
      focusIndex(Math.min(length - 1, index + digitsOnly.length));
    },
    [chars, focusIndex, length, setCode],
  );

  return (
    <Field id={id} label={label} helperText={helperText} error={error} disabled={disabled} className={className}>
      {({ id: controlId, describedBy, invalid }) => (
        <div className="space-y-3">
          <div className="flex items-center gap-2" role="group" aria-label="One-time verification code">
            {chars.map((char, index) => (
              <input
                key={index}
                ref={(el) => {
                  inputsRef.current[index] = el;
                }}
                id={index === 0 ? controlId : undefined}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={index === 0 ? length : 1}
                autoComplete={index === 0 ? 'one-time-code' : 'off'}
                data-sensitive="true"
                disabled={disabled}
                aria-label={`Digit ${index + 1} of ${length}`}
                aria-invalid={invalid || undefined}
                aria-describedby={describedBy}
                value={char}
                onChange={(event) => {
                  updateAt(index, event.target.value);
                }}
                onPaste={(event) => {
                  event.preventDefault();
                  const pasted = event.clipboardData.getData('text');
                  updateAt(index, pasted);
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Backspace' && !char && index > 0) {
                    event.preventDefault();
                    const nextChars = [...chars];
                    nextChars[index - 1] = '';
                    setCode(nextChars.join(''));
                    focusIndex(index - 1);
                  } else if (event.key === 'ArrowLeft') {
                    event.preventDefault();
                    focusIndex(index - 1);
                  } else if (event.key === 'ArrowRight') {
                    event.preventDefault();
                    focusIndex(index + 1);
                  }
                }}
                className={cn(
                  'h-11 w-10 rounded-md border bg-surface text-center font-mono text-lg font-medium tabular-nums text-text shadow-input-inner transition-[border-color,box-shadow] duration-fast sm:h-11 sm:w-11',
                  'focus:outline-none disabled:cursor-not-allowed disabled:bg-surface-2 disabled:opacity-75',
                  invalid
                    ? 'border-danger-solid focus:border-danger-solid focus:ring-[3px] focus:ring-danger-solid/20'
                    : 'border-border hover:border-border-strong focus:border-brand focus:ring-[3px] focus:ring-brand/20',
                )}
              />
            ))}
          </div>

          {onResend ? (
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                disabled={disabled || cooldown > 0}
                onClick={() => {
                  setCooldown(resendCooldownSeconds);
                  void onResend();
                }}
              >
                {cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend code'}
              </Button>
            </div>
          ) : null}
        </div>
      )}
    </Field>
  );
}
