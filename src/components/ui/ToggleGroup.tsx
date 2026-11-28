import * as RadixToggleGroup from '@radix-ui/react-toggle-group';
import { m } from 'motion/react';
import { useId, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { SPRING } from '@/lib/motion';

export interface SegmentedOption<TValue extends string = string> {
  value: TValue;
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
}

export interface SegmentedControlProps<TValue extends string = string> {
  options: readonly SegmentedOption<TValue>[];
  value: TValue;
  onValueChange: (value: TValue) => void;
  size?: 'sm' | 'md' | 'lg';
  ariaLabel: string;
  fullWidth?: boolean;
  className?: string;
}

const SEGMENT_ITEM_SIZE = {
  sm: 'h-[calc(var(--control-sm)-4px)] px-2.5 text-xs',
  md: 'h-[calc(var(--control-md)-4px)] px-3 text-sm',
  lg: 'h-[calc(var(--control-lg)-4px)] px-4 text-base',
} as const;

export function SegmentedControl<TValue extends string = string>({
  options,
  value,
  onValueChange,
  size = 'md',
  ariaLabel,
  fullWidth = false,
  className,
}: SegmentedControlProps<TValue>) {
  const indicatorId = useId();

  return (
    <RadixToggleGroup.Root
      type="single"
      value={value}
      onValueChange={(next) => {
        if (next) onValueChange(next as TValue);
      }}
      aria-label={ariaLabel}
      className={cn(
        'relative inline-flex items-center gap-0.5 rounded-md border border-border bg-surface-2 p-0.5',
        fullWidth && 'flex w-full',
        className,
      )}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <RadixToggleGroup.Item
            key={option.value}
            value={option.value}
            disabled={option.disabled}
            className={cn(
              'relative z-10 inline-flex items-center justify-center gap-1.5 rounded-sm font-medium transition-colors duration-fast',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]',
              'disabled:pointer-events-none disabled:opacity-45',
              fullWidth && 'flex-1',
              SEGMENT_ITEM_SIZE[size],
              active ? 'text-text' : 'text-text-2 hover:text-text',
            )}
          >
            {active ? (
              <m.span
                layoutId={`segment-pill-${indicatorId}`}
                transition={SPRING.layout}
                aria-hidden="true"
                className="absolute inset-0 -z-10 rounded-sm bg-surface shadow-e1"
              />
            ) : null}
            {option.icon ? (
              <span aria-hidden="true" className="inline-flex h-4 w-4 shrink-0 items-center justify-center">
                {option.icon}
              </span>
            ) : null}
            <span>{option.label}</span>
          </RadixToggleGroup.Item>
        );
      })}
    </RadixToggleGroup.Root>
  );
}

export interface ToggleGroupMultiProps {
  options: readonly SegmentedOption[];
  value: string[];
  onValueChange: (value: string[]) => void;
  size?: 'sm' | 'md' | 'lg';
  ariaLabel: string;
  className?: string;
}

export function ToggleGroup({
  options,
  value,
  onValueChange,
  size = 'md',
  ariaLabel,
  className,
}: ToggleGroupMultiProps) {
  return (
    <RadixToggleGroup.Root
      type="multiple"
      value={value}
      onValueChange={onValueChange}
      aria-label={ariaLabel}
      className={cn('inline-flex items-center gap-1', className)}
    >
      {options.map((option) => (
        <RadixToggleGroup.Item
          key={option.value}
          value={option.value}
          disabled={option.disabled}
          className={cn(
            'inline-flex items-center justify-center gap-1.5 rounded-md border font-medium transition-colors duration-fast',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]',
            'disabled:pointer-events-none disabled:opacity-45',
            'border-border bg-surface text-text-2 hover:bg-overlay-hover hover:text-text',
            'data-[state=on]:border-brand-border data-[state=on]:bg-brand-subtle data-[state=on]:text-brand-text',
            SEGMENT_ITEM_SIZE[size],
          )}
        >
          {option.icon ? (
            <span aria-hidden="true" className="inline-flex h-4 w-4 shrink-0 items-center justify-center">
              {option.icon}
            </span>
          ) : null}
          <span>{option.label}</span>
        </RadixToggleGroup.Item>
      ))}
    </RadixToggleGroup.Root>
  );
}
