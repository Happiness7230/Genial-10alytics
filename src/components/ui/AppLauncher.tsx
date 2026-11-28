import * as Popover from '@radix-ui/react-popover';
import { Grid } from 'lucide-react';
import { type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { IconButton } from '@/components/ui/IconButton';
import { Tooltip } from '@/components/ui/Tooltip';
import { cn } from '@/lib/cn';

export interface AppLauncherItem {
  id: string;
  label: string;
  description?: string | undefined;
  to: string;
  icon: ReactNode;
}

export interface AppLauncherProps {
  items: readonly AppLauncherItem[];
  className?: string | undefined;
}

export function AppLauncher({ items, className }: AppLauncherProps) {
  return (
    <Popover.Root>
      <Tooltip content="Apps & modules">
        <Popover.Trigger asChild>
          <IconButton aria-label="Open app launcher" variant="ghost" size="sm" className={className}>
            <Grid className="h-4 w-4" />
          </IconButton>
        </Popover.Trigger>
      </Tooltip>

      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={8}
          className="z-50 w-72 rounded-xl border border-border bg-surface p-3 shadow-e4"
        >
          <p className="mb-2 px-1 text-caption font-semibold uppercase tracking-wider text-text-3">
            Workspace modules
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            {items.map((item) => (
              <Popover.Close key={item.id} asChild>
                <Link
                  to={item.to}
                  className={cn(
                    'flex flex-col gap-1 rounded-lg border border-transparent p-2.5 text-start transition-colors',
                    'hover:border-border hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]',
                  )}
                >
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-brand-subtle text-brand-text">
                    {item.icon}
                  </span>
                  <span className="text-xs font-medium text-text">{item.label}</span>
                  {item.description ? (
                    <span className="line-clamp-1 text-caption text-text-3">{item.description}</span>
                  ) : null}
                </Link>
              </Popover.Close>
            ))}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
