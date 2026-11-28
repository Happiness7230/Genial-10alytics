import { type VariantProps } from 'class-variance-authority';
import type { HTMLAttributes, ReactNode } from 'react';
import { badgeVariants } from '@/components/ui/badge-variants';
import { cn } from '@/lib/cn';

const DOT_COLORS = {
  neutral: 'bg-text-3',
  brand: 'bg-brand',
  success: 'bg-success-solid',
  warning: 'bg-warning-solid',
  danger: 'bg-danger-solid',
  info: 'bg-info-solid',
} as const;

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  dot?: boolean | undefined;
  icon?: ReactNode | undefined;
}

export function Badge({
  variant = 'subtle',
  tone = 'neutral',
  size = 'sm',
  dot = false,
  icon,
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant, tone, size }), className)} {...props}>
      {dot ? (
        <span
          aria-hidden="true"
          className={cn(
            'h-1.5 w-1.5 rounded-full',
            variant === 'solid' ? 'bg-current' : DOT_COLORS[tone ?? 'neutral'],
          )}
        />
      ) : null}
      {icon ? (
        <span aria-hidden="true" className="inline-flex h-3 w-3 shrink-0 items-center justify-center">
          {icon}
        </span>
      ) : null}
      <span>{children}</span>
    </span>
  );
}
