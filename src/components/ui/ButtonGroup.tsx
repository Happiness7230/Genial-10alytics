import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface ButtonGroupProps extends HTMLAttributes<HTMLDivElement> {
  orientation?: 'horizontal' | 'vertical';
  children: ReactNode;
}

export function ButtonGroup({
  orientation = 'horizontal',
  className,
  children,
  ...props
}: ButtonGroupProps) {
  return (
    <div
      role="group"
      className={cn(
        'inline-flex',
        orientation === 'horizontal'
          ? [
              'flex-row items-center',
              '[&>*]:rounded-none',
              '[&>*:first-child]:rounded-s-md',
              '[&>*:last-child]:rounded-e-md',
              '[&>*:not(:first-child)]:-ms-px',
              '[&>*:focus-visible]:z-10 [&>*:hover]:z-[1]',
            ]
          : [
              'flex-col items-stretch',
              '[&>*]:rounded-none',
              '[&>*:first-child]:rounded-t-md',
              '[&>*:last-child]:rounded-b-md',
              '[&>*:not(:first-child)]:-mt-px',
              '[&>*:focus-visible]:z-10 [&>*:hover]:z-[1]',
            ],
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
