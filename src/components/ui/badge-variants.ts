import { cva } from 'class-variance-authority';

export const badgeVariants = cva(
  'inline-flex shrink-0 items-center gap-1.5 rounded-full font-medium whitespace-nowrap select-none',
  {
    variants: {
      variant: {
        subtle: '',
        solid: '',
        outline: 'bg-transparent border',
      },
      tone: {
        neutral: '',
        brand: '',
        success: '',
        warning: '',
        danger: '',
        info: '',
      },
      size: {
        sm: 'h-5 px-2 text-caption',
        md: 'h-6 px-2.5 text-xs',
      },
    },
    compoundVariants: [
      { variant: 'subtle', tone: 'neutral', class: 'bg-surface-3 text-text-2 border border-border-subtle' },
      { variant: 'subtle', tone: 'brand', class: 'bg-brand-subtle text-brand-text border border-brand-border' },
      { variant: 'subtle', tone: 'success', class: 'bg-success-subtle text-success-text border border-success-border' },
      { variant: 'subtle', tone: 'warning', class: 'bg-warning-subtle text-warning-text border border-warning-border' },
      { variant: 'subtle', tone: 'danger', class: 'bg-danger-subtle text-danger-text border border-danger-border' },
      { variant: 'subtle', tone: 'info', class: 'bg-info-subtle text-info-text border border-info-border' },
      { variant: 'solid', tone: 'neutral', class: 'bg-neutral-800 text-neutral-50' },
      { variant: 'solid', tone: 'brand', class: 'bg-brand text-brand-foreground' },
      { variant: 'solid', tone: 'success', class: 'bg-success-solid text-success-foreground' },
      { variant: 'solid', tone: 'warning', class: 'bg-warning-solid text-warning-foreground' },
      { variant: 'solid', tone: 'danger', class: 'bg-danger-solid text-danger-foreground' },
      { variant: 'solid', tone: 'info', class: 'bg-info-solid text-info-foreground' },
      { variant: 'outline', tone: 'neutral', class: 'border-border-strong text-text-2' },
      { variant: 'outline', tone: 'brand', class: 'border-brand-border text-brand-text' },
      { variant: 'outline', tone: 'success', class: 'border-success-border text-success-text' },
      { variant: 'outline', tone: 'warning', class: 'border-warning-border text-warning-text' },
      { variant: 'outline', tone: 'danger', class: 'border-danger-border text-danger-text' },
      { variant: 'outline', tone: 'info', class: 'border-info-border text-info-text' },
    ],
    defaultVariants: {
      variant: 'subtle',
      tone: 'neutral',
      size: 'sm',
    },
  },
);
