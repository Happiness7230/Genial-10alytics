import { Slot } from '@radix-ui/react-slot';
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { buttonVariants } from '@/components/ui/button-variants';
import { type ButtonSize, type ButtonVariant } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { cn } from '@/lib/cn';

const ICON_BUTTON_SIZES: Record<ButtonSize, string> = {
  sm: 'h-control-sm w-control-sm !px-0',
  md: 'h-control-md w-control-md !px-0',
  lg: 'h-control-lg w-control-lg !px-0',
};

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label'> {
  'aria-label': string;
  variant?: Exclude<ButtonVariant, 'link'>;
  size?: ButtonSize;
  loading?: boolean;
  asChild?: boolean;
  children: ReactNode;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      'aria-label': ariaLabel,
      variant = 'ghost',
      size = 'md',
      loading = false,
      disabled,
      asChild = false,
      type = 'button',
      className,
      onClick,
      children,
      ...props
    },
    ref,
  ) => {
    const isDisabled = Boolean(disabled) || loading;
    const classes = cn(
      buttonVariants({ variant, size }),
      ICON_BUTTON_SIZES[size],
      loading && 'cursor-progress',
      className,
    );

    if (asChild) {
      return (
        <Slot
          ref={ref}
          aria-label={ariaLabel}
          aria-busy={loading || undefined}
          className={classes}
          {...props}
        >
          {children}
        </Slot>
      );
    }

    return (
      <button
        ref={ref}
        type={type}
        aria-label={ariaLabel}
        aria-busy={loading || undefined}
        disabled={isDisabled}
        onClick={(event) => {
          if (isDisabled) {
            event.preventDefault();
            return;
          }
          onClick?.(event);
        }}
        className={classes}
        {...props}
      >
        {loading ? (
          <Spinner size="sm" />
        ) : (
          <span aria-hidden="true" className="inline-flex items-center justify-center">
            {children}
          </span>
        )}
      </button>
    );
  },
);

IconButton.displayName = 'IconButton';
