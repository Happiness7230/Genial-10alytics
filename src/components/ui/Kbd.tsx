import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface KbdProps {
  children: ReactNode;
  className?: string;
}

export function Kbd({ children, className }: KbdProps) {
  return (
    <kbd
      className={cn(
        'inline-flex h-5 min-w-[20px] select-none items-center justify-center rounded-xs border border-border bg-surface-2 px-1.5 font-mono text-caption font-medium text-text-2 shadow-[0_1px_0_0_var(--border)]',
        className,
      )}
    >
      {children}
    </kbd>
  );
}
