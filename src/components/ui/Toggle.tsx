import * as RadixToggle from '@radix-ui/react-toggle';
import { type VariantProps } from 'class-variance-authority';
import { forwardRef, type ComponentPropsWithoutRef, type ElementRef } from 'react';
import { toggleVariants } from '@/components/ui/toggle-variants';
import { cn } from '@/lib/cn';

export type ToggleProps = ComponentPropsWithoutRef<typeof RadixToggle.Root> &
  VariantProps<typeof toggleVariants>;

export const Toggle = forwardRef<ElementRef<typeof RadixToggle.Root>, ToggleProps>(
  ({ className, variant, size, ...props }, ref) => (
    <RadixToggle.Root
      ref={ref}
      className={cn(toggleVariants({ variant, size }), className)}
      {...props}
    />
  ),
);

Toggle.displayName = 'Toggle';
