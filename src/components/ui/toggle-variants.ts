import { cva } from 'class-variance-authority';

export const toggleVariants = cva(
  [
    'inline-flex select-none items-center justify-center rounded-md font-medium transition-colors duration-fast ease-out',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
    'disabled:pointer-events-none disabled:opacity-45',
    'active:scale-[0.98] motion-reduce:active:scale-100',
  ].join(' '),
  {
    variants: {
      variant: {
        outline:
          'border border-border bg-surface text-text-2 hover:bg-overlay-hover hover:text-text data-[state=on]:border-brand-border data-[state=on]:bg-brand-subtle data-[state=on]:text-brand-text',
        ghost:
          'border border-transparent bg-transparent text-text-2 hover:bg-overlay-hover hover:text-text data-[state=on]:bg-surface-3 data-[state=on]:text-text',
      },
      size: {
        sm: 'h-control-sm px-2.5 text-xs gap-1.5',
        md: 'h-control-md px-3 text-sm gap-1.5',
        lg: 'h-control-lg px-4 text-base gap-2',
      },
    },
    defaultVariants: {
      variant: 'outline',
      size: 'md',
    },
  },
);
