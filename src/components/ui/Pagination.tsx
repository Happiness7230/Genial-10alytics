import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { Select } from '@/components/ui/Select';
import { cn } from '@/lib/cn';

export interface PaginationProps {
  page: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: ((pageSize: number) => void) | undefined;
  pageSizeOptions?: readonly number[] | undefined;
  variant?: 'numbered' | 'load-more' | 'infinite' | undefined;
  loading?: boolean | undefined;
  onLoadMore?: (() => void) | undefined;
  hasMore?: boolean | undefined;
  className?: string | undefined;
}

function getPageNumbers(current: number, totalPages: number): (number | 'ellipsis')[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages: (number | 'ellipsis')[] = [1];
  const left = Math.max(2, current - 1);
  const right = Math.min(totalPages - 1, current + 1);

  if (left > 2) pages.push('ellipsis');
  for (let p = left; p <= right; p += 1) {
    pages.push(p);
  }
  if (right < totalPages - 1) pages.push('ellipsis');
  pages.push(totalPages);
  return pages;
}

export function Pagination({
  page,
  pageSize,
  totalItems,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 25, 50, 100],
  variant = 'numbered',
  loading = false,
  onLoadMore,
  hasMore = false,
  className,
}: PaginationProps) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (variant !== 'infinite' || !hasMore || loading || !onLoadMore) return;
    const node = sentinelRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          onLoadMore();
        }
      },
      { rootMargin: '120px' },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
    };
  }, [hasMore, loading, onLoadMore, variant]);

  if (variant === 'load-more') {
    return (
      <div className={cn('flex flex-col items-center gap-2 py-2', className)}>
        <p className="font-mono text-xs tabular-nums text-text-3">
          {totalItems.toLocaleString('en-US')} total items
        </p>
        {hasMore ? (
          <Button variant="secondary" size="sm" loading={loading} onClick={onLoadMore}>
            Load more
          </Button>
        ) : null}
      </div>
    );
  }

  if (variant === 'infinite') {
    return (
      <div ref={sentinelRef} className={cn('flex justify-center py-4', className)}>
        {loading ? (
          <span className="text-xs text-text-3">Loading more items...</span>
        ) : hasMore ? (
          <Button variant="ghost" size="sm" onClick={onLoadMore}>
            Load more
          </Button>
        ) : (
          <span className="text-xs text-text-3">All items loaded</span>
        )}
      </div>
    );
  }

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const pages = getPageNumbers(page, totalPages);
  const startItem = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const endItem = Math.min(totalItems, page * pageSize);

  return (
    <nav
      aria-label="Pagination"
      className={cn(
        'flex flex-wrap items-center justify-between gap-3 text-xs text-text-2',
        className,
      )}
    >
      <div className="flex items-center gap-3">
        <span className="font-mono tabular-nums">
          {startItem}–{endItem} of {totalItems.toLocaleString('en-US')}
        </span>

        {onPageSizeChange ? (
          <div className="hidden items-center gap-1.5 sm:flex">
            <span className="text-text-3">Rows</span>
            <Select
              size="sm"
              aria-label="Rows per page"
              value={String(pageSize)}
              onValueChange={(next) => {
                onPageSizeChange(Number.parseInt(next, 10));
              }}
              options={pageSizeOptions.map((opt) => ({ value: String(opt), label: String(opt) }))}
              className="w-20"
            />
          </div>
        ) : null}
      </div>

      {/* Mobile compact pagination */}
      <div className="flex items-center gap-2 sm:hidden">
        <IconButton
          aria-label="Previous page"
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => {
            onPageChange(page - 1);
          }}
        >
          <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
        </IconButton>
        <span className="font-mono text-xs tabular-nums text-text">
          Page {page} of {totalPages}
        </span>
        <IconButton
          aria-label="Next page"
          variant="outline"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => {
            onPageChange(page + 1);
          }}
        >
          <ChevronRight className="h-4 w-4 rtl:rotate-180" />
        </IconButton>
      </div>

      {/* Desktop numbered pages */}
      <div className="hidden items-center gap-1 sm:flex">
        <IconButton
          aria-label="Previous page"
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => {
            onPageChange(page - 1);
          }}
        >
          <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
        </IconButton>

        {pages.map((entry, idx) =>
          entry === 'ellipsis' ? (
            <span key={`e-${idx}`} className="px-1.5 text-text-3">
              …
            </span>
          ) : (
            <button
              key={entry}
              type="button"
              aria-label={`Page ${entry}`}
              aria-current={entry === page ? 'page' : undefined}
              onClick={() => {
                onPageChange(entry);
              }}
              className={cn(
                'inline-flex h-control-sm min-w-[32px] items-center justify-center rounded-md border px-2 font-mono text-xs font-medium tabular-nums transition-colors duration-instant',
                entry === page
                  ? 'border-brand-border bg-brand-subtle text-brand-text'
                  : 'border-transparent text-text-2 hover:bg-overlay-hover hover:text-text',
              )}
            >
              {entry}
            </button>
          ),
        )}

        <IconButton
          aria-label="Next page"
          variant="outline"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => {
            onPageChange(page + 1);
          }}
        >
          <ChevronRight className="h-4 w-4 rtl:rotate-180" />
        </IconButton>
      </div>
    </nav>
  );
}
