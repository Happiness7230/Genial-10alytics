import { ZxcvbnFactory } from '@zxcvbn-ts/core';
import * as zxcvbnCommonPackage from '@zxcvbn-ts/language-common';
import * as zxcvbnEnPackage from '@zxcvbn-ts/language-en';
import { Eye, EyeOff, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Input, type InputSize } from '@/components/ui/Input';
import { useControllableState } from '@/hooks/useControllableState';
import { useDebouncedCallback } from '@/hooks/useDebouncedCallback';
import { cn } from '@/lib/cn';

let zxcvbnInstance: ZxcvbnFactory | null = null;
function getZxcvbn(): ZxcvbnFactory {
  zxcvbnInstance ??= new ZxcvbnFactory({
    translations: zxcvbnEnPackage.translations,
    graphs: zxcvbnCommonPackage.adjacencyGraphs,
    dictionary: {
      ...zxcvbnCommonPackage.dictionary,
      ...zxcvbnEnPackage.dictionary,
    },
  });
  return zxcvbnInstance;
}

export interface StrengthMeterProps {
  password: string;
  userInputs?: string[] | undefined;
  breached?: boolean | null;
}

const SCORE_LABELS = ['Very weak', 'Weak', 'Fair', 'Strong', 'Very strong'] as const;
const SCORE_BAR_COLORS = [
  'bg-danger-solid',
  'bg-danger-solid',
  'bg-warning-solid',
  'bg-success-solid',
  'bg-success-solid',
] as const;

export function StrengthMeter({ password, userInputs = [], breached = null }: StrengthMeterProps) {
  const result = useMemo(() => {
    if (!password) return null;
    return getZxcvbn().check(password, userInputs);
  }, [password, userInputs]);

  if (!result) return null;

  const score = result.score;
  const activeColor = SCORE_BAR_COLORS[score];
  const label = SCORE_LABELS[score];
  const feedback =
    result.feedback.warning && result.feedback.warning.length > 0
      ? result.feedback.warning
      : (result.feedback.suggestions[0] ?? '');

  return (
    <div className="space-y-1.5" aria-live="polite">
      <div className="grid grid-cols-4 gap-1" role="meter" aria-valuemin={0} aria-valuemax={4} aria-valuenow={score} aria-label="Password strength">
        {[0, 1, 2, 3].map((segment) => {
          const filled = password.length > 0 && score >= segment + 1;
          return (
            <span
              key={segment}
              className={cn(
                'h-1.5 rounded-full transition-colors duration-fast',
                filled ? activeColor : 'bg-surface-3',
              )}
            />
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-medium text-text-2">
          Strength: <span className="text-text">{label}</span>
        </span>
        {breached === true ? (
          <span className="inline-flex items-center gap-1 font-medium text-danger-text">
            <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
            Found in known data breaches
          </span>
        ) : breached === false ? (
          <span className="inline-flex items-center gap-1 text-success-text">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Not found in breach check
          </span>
        ) : null}
      </div>

      {feedback ? <p className="text-xs text-text-3">{feedback}</p> : null}
    </div>
  );
}

export interface PasswordInputProps {
  id?: string;
  label?: ReactNode;
  helperText?: ReactNode;
  error?: string | undefined;
  value?: string | undefined;
  defaultValue?: string;
  onChange?: (value: string) => void;
  showStrengthMeter?: boolean;
  userInputs?: string[];
  /**
   * Optional k-anonymity breach check via backend proxy (receives 5-char SHA-1 prefix or delegates to backend).
   */
  onCheckBreached?: (password: string, signal: AbortSignal) => Promise<boolean>;
  autoComplete?: 'current-password' | 'new-password' | 'off';
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  size?: InputSize;
  className?: string;
}

export function PasswordInput({
  id,
  label = 'Password',
  helperText,
  error,
  value,
  defaultValue = '',
  onChange,
  showStrengthMeter = false,
  userInputs,
  onCheckBreached,
  autoComplete = 'current-password',
  placeholder,
  disabled = false,
  required = false,
  size = 'md',
  className,
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const [breached, setBreached] = useState<boolean | null>(null);
  const [password, setPassword] = useControllableState({
    value,
    defaultValue,
    onChange,
  });

  const abortRef = useState<{ controller: AbortController | null }>({ controller: null })[0];

  const { run: debouncedBreachCheck, cancel } = useDebouncedCallback((pwd: string) => {
    if (!onCheckBreached || pwd.length < 8) {
      setBreached(null);
      return;
    }
    abortRef.controller?.abort();
    const controller = new AbortController();
    abortRef.controller = controller;
    void onCheckBreached(pwd, controller.signal)
      .then((found) => {
        if (!controller.signal.aborted) setBreached(found);
      })
      .catch(() => {
        if (!controller.signal.aborted) setBreached(null);
      });
  }, 450);

  useEffect(() => {
    return () => {
      cancel();
      abortRef.controller?.abort();
    };
  }, [abortRef, cancel]);

  return (
    <div className={cn('space-y-2', className)}>
      <Input
        id={id}
        type={visible ? 'text' : 'password'}
        label={label}
        helperText={helperText}
        error={error}
        required={required}
        disabled={disabled}
        size={size}
        autoComplete={autoComplete}
        spellCheck={false}
        data-sensitive="true"
        placeholder={placeholder}
        value={password}
        onChange={(event) => {
          const next = event.target.value;
          setPassword(next);
          if (onCheckBreached) debouncedBreachCheck(next);
        }}
        suffix={
          <button
            type="button"
            aria-label={visible ? 'Hide password' : 'Show password'}
            aria-pressed={visible}
            disabled={disabled}
            onClick={() => {
              setVisible((prev) => !prev);
            }}
            className="inline-flex h-6 w-6 items-center justify-center rounded-xs text-text-3 transition-colors hover:bg-overlay-hover hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]"
          >
            {visible ? (
              <EyeOff className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            )}
          </button>
        }
      />

      {showStrengthMeter ? (
        <StrengthMeter password={password} userInputs={userInputs} breached={breached} />
      ) : null}
    </div>
  );
}
