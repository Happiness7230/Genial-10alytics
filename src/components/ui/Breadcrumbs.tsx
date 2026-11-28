import * as Popover from '@radix-ui/react-popover';
import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react';
import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/cn';

export interface BreadcrumbItem {
  label: string;
  to?: string | undefined;
}

export interface BreadcrumbsProps {
  items: readonly BreadcrumbItem[];
  maxVisible?: number | undefined;
  className?: string | undefined;
}

export function Breadcrumbs({
  items,
  maxVisible = 4,
  className,
}: BreadcrumbsProps) {
  if (items.length === 0) return null;

  const shouldCollapse = items.length > maxVisible;
  const firstItem = items[0];
  const collapsedItems = shouldCollapse ? items.slice(1, items.length - 2) : [];
  const tailItems = shouldCollapse ? items.slice(items.length - 2) : items.slice(1);
  const previousItem = items.length >= 2 ? items[items.length - 2] : undefined;

  return (
    <nav aria-label="Breadcrumb" className={cn('min-w-0', className)}>
      {/* Mobile compact back link */}
      <div className="flex items-center sm:hidden">
        {previousItem?.to ? (
          <Link
            to={previousItem.to}
            className="inline-flex items-center gap-1 text-sm font-medium text-text-2 hover:text-text"
          >
            <ChevronLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            <span className="truncate">{previousItem.label}</span>
          </Link>
        ) : (
          <span className="truncate text-sm font-medium text-text">
            {items[items.length - 1]?.label}
          </span>
        )}
      </div>

      {/* Desktop full trail with middle ellipsis collapse */}
      <ol className="hidden flex-wrap items-center gap-1.5 text-sm sm:flex">
        {firstItem ? (
          <li className="inline-flex items-center gap-1.5">
            {firstItem.to && items.length > 1 ? (
              <Link
                to={firstItem.to}
                className="truncate text-text-2 transition-colors hover:text-text"
              >
                {firstItem.label}
              </Link>
            ) : (
              <span
                aria-current={items.length === 1 ? 'page' : undefined}
                className={cn(
                  'truncate',
                  items.length === 1 ? 'font-medium text-text' : 'text-text-2',
                )}
              >
                {firstItem.label}
              </span>
            )}
          </li>
        ) : null}

        {collapsedItems.length > 0 ? (
          <li className="inline-flex items-center gap-1.5">
            <ChevronRight className="h-3.5 w-3.5 text-text-3 rtl:rotate-180" aria-hidden="true" />
            <Popover.Root>
              <Popover.Trigger asChild>
                <button
                  type="button"
                  aria-label={`Show ${collapsedItems.length} intermediate breadcrumbs`}
                  className="inline-flex h-6 w-6 items-center justify-center rounded-sm text-text-3 hover:bg-overlay-hover hover:text-text"
                >
                  <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                </button>
              </Popover.Trigger>
              <Popover.Portal>
                <Popover.Content
                  sideOffset={6}
                  className="z-50 min-w-[180px] rounded-lg border border-border bg-surface p-1 shadow-e4"
                >
                  {collapsedItems.map((entry) => (
                    <div key={entry.label}>
                      {entry.to ? (
                        <Link
                          to={entry.to}
                          className="block rounded-sm px-2.5 py-1.5 text-xs text-text-2 hover:bg-overlay-hover hover:text-text"
                        >
                          {entry.label}
                        </Link>
                      ) : (
                        <span className="block px-2.5 py-1.5 text-xs text-text-3">
                          {entry.label}
                        </span>
                      )}
                    </div>
                  ))}
                </Popover.Content>
              </Popover.Portal>
            </Popover.Root>
          </li>
        ) : null}

        {tailItems.map((item, idx) => {
          const isLast = idx === tailItems.length - 1;
          return (
            <Fragment key={`${item.label}-${idx}`}>
              <li className="inline-flex items-center gap-1.5">
                <ChevronRight
                  className="h-3.5 w-3.5 text-text-3 rtl:rotate-180"
                  aria-hidden="true"
                />
                {item.to && !isLast ? (
                  <Link
                    to={item.to}
                    className="truncate text-text-2 transition-colors hover:text-text"
                  >
                    {item.label}
                  </Link>
                ) : (
                  <span
                    aria-current={isLast ? 'page' : undefined}
                    className={cn(
                      'truncate',
                      isLast ? 'font-medium text-text' : 'text-text-2',
                    )}
                  >
                    {item.label}
                  </span>
                )}
              </li>
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
