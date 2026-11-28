import { Slot } from '@radix-ui/react-slot';
import { type VariantProps } from 'class-variance-authority';
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { buttonVariants } from '@/components/ui/button-variants';
import { Spinner } from '@/components/ui/Spinner';
import { cn } from '@/lib/cn';

export type ButtonVariant = NonNullable<VariantProps<typeof buttonVariants>['variant']>;
export type ButtonSize = NonNullable<VariantProps<typeof buttonVariants>['size']>;

export type ResponsiveFullWidth =
  | boolean
  | {
      base?: boolean;
      sm?: boolean;
      md?: boolean;
      lg?: boolean;
    };

function resolveFullWidthClasses(fullWidth: ResponsiveFullWidth | undefined): string {
  if (!fullWidth) return '';
  if (fullWidth === true) return 'w-full';
  const classes: string[] = [];
  if (fullWidth.base) classes.push('w-full');
  else if (fullWidth.base === false) classes.push('w-auto');
  if (fullWidth.sm === true) classes.push('sm:w-full');
  else if (fullWidth.sm === false) classes.push('sm:w-auto');
  if (fullWidth.md === true) classes.push('md:w-full');
  else if (fullWidth.md === false) classes.push('md:w-auto');
  if (fullWidth.lg === true) classes.push('lg:w-full');
  else if (fullWidth.lg === false) classes.push('lg:w-auto');
  return classes.join(' ');
}

export interface ButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'color'>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
  loadingLabel?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: ResponsiveFullWidth;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      asChild = false,
      loading = false,
      loadingLabel,
      disabled,
      leftIcon,
      rightIcon,
      fullWidth,
      type = 'button',
      onClick,
      children,
      ...props
    },
    ref,
  ) => {
    const isDisabled = Boolean(disabled) || loading;
    const widthClasses = resolveFullWidthClasses(fullWidth);

    if (asChild) {
      return (
        <Slot
          ref={ref}
          className={cn(buttonVariants({ variant, size }), widthClasses, className)}
          aria-busy={loading || undefined}
          aria-disabled={isDisabled || undefined}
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
        disabled={isDisabled}
        aria-busy={loading || undefined}
        onClick={(event) => {
          if (isDisabled) {
            event.preventDefault();
            return;
          }
          onClick?.(event);
        }}
        className={cn(
          buttonVariants({ variant, size }),
          widthClasses,
          loading && 'cursor-progress',
          className,
        )}
        {...props}
      >
        {loading ? (
          <span className="inline-grid place-items-center">
            <span className="invisible col-start-1 row-start-1 inline-flex items-center gap-1.5">
              {leftIcon ? <span className="inline-flex h-4 w-4 shrink-0">{leftIcon}</span> : null}
              <span>{children}</span>
              {rightIcon ? <span className="inline-flex h-4 w-4 shrink-0">{rightIcon}</span> : null}
            </span>
            <span className="col-start-1 row-start-1 inline-flex items-center gap-1.5">
              <Spinner size="sm" />
              {loadingLabel ? <span>{loadingLabel}</span> : null}
            </span>
          </span>
        ) : (
          <>
            {leftIcon ? (
              <span aria-hidden="true" className="inline-flex h-4 w-4 shrink-0 items-center justify-center">
                {leftIcon}
              </span>
            ) : null}
            <span>{children}</span>
            {rightIcon ? (
              <span aria-hidden="true" className="inline-flex h-4 w-4 shrink-0 items-center justify-center">
                {rightIcon}
              </span>
            ) : null}
          </>
        )}
      </button>
    );
  },
);

Button.displayName = 'Button';
