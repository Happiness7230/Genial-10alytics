import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const res = cn(
  'group relative flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium transition-colors duration-fast',
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]',
  false && 'justify-center px-0',
  true ? 'bg-surface-2 text-text font-semibold shadow-xs' : 'text-text-2 hover:bg-overlay-hover hover:text-text',
);

console.log('Result of cn():', res);
