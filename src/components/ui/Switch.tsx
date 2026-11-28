import * as RadixSwitch from '@radix-ui/react-switch';
import { m } from 'motion/react';
import { useId, type ReactNode } from 'react';
import { Spinner } from '@/components/ui/Spinner';
import { cn } from '@/lib/cn';
import { SPRING } from '@/lib/motion';

export interface SwitchProps {
  id?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  label?: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
  pending?: boolean;
  name?: string;
  className?: string;
}

export function Switch({
  id,
  checked,
  defaultChecked,
  onCheckedChange,
  label,
  description,
  disabled = false,
  pending = false,
  name,
  className,
}: SwitchProps) {
  const autoId = useId();
  const controlId = id ?? autoId;
  const isDisabled = disabled || pending;

  return (
    <div className={cn('inline-flex items-start gap-2.5', className)}>
      <RadixSwitch.Root
        id={controlId}
        checked={checked}
        defaultChecked={defaultChecked}
        onCheckedChange={(next) => {
          if (pending) return;
          onCheckedChange?.(next);
        }}
        disabled={isDisabled}
        aria-busy={pending || undefined}
        name={name}
        className={cn(
          'relative mt-0.5 inline-flex h-5 w-9 shrink-0 items-center rounded-full border border-transparent p-0.5 transition-colors duration-fast ease-out',
          "before:absolute before:-inset-2.5 before:content-[''] sm:before:inset-0",
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
          'disabled:cursor-not-allowed disabled:opacity-60',
          'bg-surface-3 data-[state=checked]:bg-brand',
        )}
      >
        <RadixSwitch.Thumb asChild>
          <m.span
            layout
            transition={SPRING.snappy}
            className={cn(
              'flex h-4 w-4 items-center justify-center rounded-full bg-surface shadow-e1 transition-transform duration-fast',
              'data-[state=checked]:translate-x-4 rtl:data-[state=checked]:-translate-x-4',
            )}
          >
            {pending ? <Spinner size="xs" className="scale-75 text-text-2" /> : null}
          </m.span>
        </RadixSwitch.Thumb>
      </RadixSwitch.Root>

      {label || description ? (
        <label
          htmlFor={controlId}
          className={cn(
            'flex select-none flex-col gap-0.5 text-sm leading-tight',
            isDisabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
          )}
        >
          {label ? <span className="font-medium text-text">{label}</span> : null}
          {description ? <span className="text-xs text-text-3">{description}</span> : null}
        </label>
      ) : null}
    </div>
  );
}
