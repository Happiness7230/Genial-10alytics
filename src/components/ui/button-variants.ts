import { cva } from 'class-variance-authority';

export const buttonVariants = cva(
  [
    'relative inline-flex select-none items-center justify-center whitespace-nowrap rounded-md font-medium',
    'transition-[background-color,border-color,color,box-shadow,transform] duration-instant ease-out',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
    'disabled:pointer-events-none disabled:opacity-50',
    'active:scale-[0.98] motion-reduce:active:scale-100',
  ].join(' '),
  {
    variants: {
      variant: {
        primary: [
          'bg-brand text-brand-foreground border border-brand-600/80',
          'shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_1px_2px_rgba(16,16,20,0.12)]',
          'hover:bg-brand-600 active:bg-brand-700',
        ].join(' '),
        secondary: [
          'bg-surface-2 text-text border border-border shadow-e1',
          'hover:bg-surface-3 hover:border-border-strong active:bg-surface-3',
        ].join(' '),
        outline: [
          'bg-surface text-text border border-border shadow-e0',
          'hover:bg-overlay-hover hover:border-border-strong active:bg-overlay-pressed',
        ].join(' '),
        ghost: [
          'bg-transparent text-text-2 border border-transparent',
          'hover:bg-overlay-hover hover:text-text active:bg-overlay-pressed',
        ].join(' '),
        destructive: [
          'bg-danger-solid text-danger-foreground border border-danger-hover',
          'shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_1px_2px_rgba(16,16,20,0.12)]',
          'hover:bg-danger-hover active:brightness-95',
        ].join(' '),
        link: [
          'bg-transparent text-brand-text border border-transparent underline-offset-4',
          'hover:underline active:opacity-80 !px-0 !h-auto',
        ].join(' '),
        premium: [
          'gradient-hairline-border bg-surface text-text shadow-e1',
          'hover:bg-brand-subtle hover:shadow-e2 active:bg-overlay-pressed',
        ].join(' '),
      },
      size: {
        sm: 'h-control-sm px-3 text-xs gap-1.5',
        md: 'h-control-md px-[14px] text-sm gap-1.5',
        lg: 'h-control-lg px-[18px] text-base gap-1.5',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
);
