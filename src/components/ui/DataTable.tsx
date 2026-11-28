import * as Popover from '@radix-ui/react-popover';
import {
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  getFilteredRowModel,
  getGroupedRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnFiltersState,
  type ColumnPinningState,
  type ExpandedState,
  type GroupingState,
  type Row,
  type RowSelectionState,
  type SortingState,
  type VisibilityState,
} from '@tanstack/react-table';
import { useVirtualizer } from '@tanstack/react-virtual';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Bookmark,
  ChevronDown,
  ChevronRight,
  Columns3,
  Download,
  Filter,
  MoreHorizontal,
  Plus,
  X,
} from 'lucide-react';
import { AnimatePresence, m } from 'motion/react';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { z } from 'zod';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { Drawer } from '@/components/ui/Drawer';
import { EmptyState } from '@/components/ui/EmptyState';
import { IconButton } from '@/components/ui/IconButton';
import { Pagination } from '@/components/ui/Pagination';
import { SearchInput } from '@/components/ui/SearchInput';
import { Skeleton } from '@/components/ui/Skeleton';
import { Tag } from '@/components/ui/Tag';
import { useIsMobile } from '@/hooks/useMediaQuery';
import { cn } from '@/lib/cn';
import { DURATION_S, EASING } from '@/lib/motion';
import { escapeCsvCell } from '@/lib/security';

export interface DataTableSavedView {
  id: string;
  name: string;
  sorting?: SortingState | undefined;
  columnVisibility?: VisibilityState | undefined;
  columnFilters?: ColumnFiltersState | undefined;
  search?: string | undefined;
}

export interface DataTableBulkAction<TData> {
  id: string;
  label: string;
  tone?: 'default' | 'danger' | undefined;
  onAction: (rows: TData[], allAcrossPages: boolean) => void;
}

export interface DataTableRowAction<TData> {
  id: string;
  label: string;
  danger?: boolean | undefined;
  onSelect: (row: TData) => void;
}

export interface DataTableFilterChip {
  id: string;
  label: string;
  onRemove: () => void;
}

export interface DataTableProps<TData> {
  data: readonly TData[];
  columns: ColumnDef<TData>[];
  getRowId?: ((row: TData, index: number) => string) | undefined;
  /** Loading on first load (renders skeleton rows) */
  loading?: boolean | undefined;
  /** Background refetch indicator (top subtle progress bar) */
  refetching?: boolean | undefined;
  error?: string | undefined;
  onRetry?: (() => void) | undefined;
  search?: string | undefined;
  onSearchChange?: ((search: string) => void) | undefined;
  searchPlaceholder?: string | undefined;
  /** Server-side pagination / sorting mode */
  manualMode?: boolean | undefined;
  page?: number | undefined;
  pageSize?: number | undefined;
  totalItems?: number | undefined;
  onPageChange?: ((page: number) => void) | undefined;
  onPageSizeChange?: ((pageSize: number) => void) | undefined;
  sorting?: SortingState | undefined;
  onSortingChange?: ((sorting: SortingState) => void) | undefined;
  selectable?: boolean | undefined;
  bulkActions?: readonly DataTableBulkAction<TData>[] | undefined;
  rowActions?: ((row: TData) => readonly DataTableRowAction<TData>[]) | undefined;
  renderExpandedRow?: ((row: TData) => ReactNode) | undefined;
  onRowClick?: ((row: TData) => void) | undefined;
  onRowHover?: ((row: TData) => void) | undefined;
  filterDrawerContent?: ReactNode | undefined;
  activeFilterChips?: readonly DataTableFilterChip[] | undefined;
  onClearAllFilters?: (() => void) | undefined;
  savedViews?: readonly DataTableSavedView[] | undefined;
  onSaveView?: ((view: DataTableSavedView) => void) | undefined;
  exportFilename?: string | undefined;
  cardListOnMobile?: boolean | undefined;
  renderMobileCard?: ((row: TData) => ReactNode) | undefined;
  emptyTitle?: string | undefined;
  emptyDescription?: string | undefined;
  className?: string | undefined;
}

export function DataTable<TData>({
  data,
  columns,
  getRowId,
  loading = false,
  refetching = false,
  error,
  onRetry,
  search: controlledSearch,
  onSearchChange,
  searchPlaceholder = 'Search records...',
  manualMode = false,
  page: controlledPage = 1,
  pageSize: controlledPageSize = 10,
  totalItems,
  onPageChange,
  onPageSizeChange,
  sorting: controlledSorting,
  onSortingChange,
  selectable = true,
  bulkActions = [],
  rowActions,
  renderExpandedRow,
  onRowClick,
  onRowHover,
  filterDrawerContent,
  activeFilterChips = [],
  onClearAllFilters,
  savedViews = [],
  onSaveView,
  exportFilename = 'export.csv',
  cardListOnMobile = true,
  renderMobileCard,
  emptyTitle = 'No records found',
  emptyDescription = 'Try adjusting your search or filter criteria.',
  className,
}: DataTableProps<TData>) {
  const isMobile = useIsMobile();
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const lastClickedRowIdx = useRef<number | null>(null);
  const shiftHeldRef = useRef(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Shift') shiftHeldRef.current = true;
    };
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.key === 'Shift') shiftHeldRef.current = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  const [internalSearch, setInternalSearch] = useState('');
  const searchValue = controlledSearch ?? internalSearch;

  const [internalSorting, setInternalSorting] = useState<SortingState>([]);
  const sorting = controlledSorting ?? internalSorting;

  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [columnPinning, setColumnPinning] = useState<ColumnPinningState>({});
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [expanded, setExpanded] = useState<ExpandedState>({});
  const [grouping, setGrouping] = useState<GroupingState>([]);
  const [selectAllAcrossPages, setSelectAllAcrossPages] = useState(false);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [newViewName, setNewViewName] = useState('');
  const [internalPage, setInternalPage] = useState(1);
  const [internalPageSize, setInternalPageSize] = useState(10);

  const page = manualMode ? controlledPage : internalPage;
  const pageSize = manualMode ? controlledPageSize : internalPageSize;

  const tableColumns = useMemo<ColumnDef<TData>[]>(() => {
    const prefixCols: ColumnDef<TData>[] = [];

    if (selectable) {
      prefixCols.push({
        id: '__select',
        size: 40,
        enableSorting: false,
        enableResizing: false,
        header: ({ table }) => (
          <Checkbox
            aria-label="Select all rows on page"
            checked={
              table.getIsAllPageRowsSelected()
                ? true
                : table.getIsSomePageRowsSelected()
                  ? 'indeterminate'
                  : false
            }
            onCheckedChange={(checked) => {
              setSelectAllAcrossPages(false);
              table.toggleAllPageRowsSelected(checked === true);
            }}
          />
        ),
        cell: ({ row, table }) => (
          <Checkbox
            aria-label={`Select row ${row.index + 1}`}
            checked={row.getIsSelected()}
            onCheckedChange={(checked) => {
              setSelectAllAcrossPages(false);
              if (shiftHeldRef.current && lastClickedRowIdx.current !== null) {
                const rows = table.getRowModel().rows;
                const start = Math.min(lastClickedRowIdx.current, row.index);
                const end = Math.max(lastClickedRowIdx.current, row.index);
                const nextSelection = { ...rowSelection };
                for (let i = start; i <= end; i += 1) {
                  const r = rows[i];
                  if (r) nextSelection[r.id] = checked === true;
                }
                setRowSelection(nextSelection);
              } else {
                row.toggleSelected(checked === true);
              }
              lastClickedRowIdx.current = row.index;
            }}
          />
        ),
      });
    }

    if (renderExpandedRow) {
      prefixCols.push({
        id: '__expand',
        size: 36,
        enableSorting: false,
        enableResizing: false,
        header: () => <span className="sr-only">Expand</span>,
        cell: ({ row }) => (
          <button
            type="button"
            aria-label={row.getIsExpanded() ? 'Collapse row' : 'Expand row'}
            aria-expanded={row.getIsExpanded()}
            onClick={(event) => {
              event.stopPropagation();
              row.toggleExpanded();
            }}
            className="inline-flex h-6 w-6 items-center justify-center rounded-xs text-text-3 hover:bg-overlay-hover hover:text-text"
          >
            {row.getIsExpanded() ? (
              <ChevronDown className="h-3.5 w-3.5" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
            )}
          </button>
        ),
      });
    }

    const suffixCols: ColumnDef<TData>[] = [];
    if (rowActions) {
      suffixCols.push({
        id: '__actions',
        size: 48,
        enableSorting: false,
        enableResizing: false,
        header: () => <span className="sr-only">Actions</span>,
        cell: ({ row }) => {
          const actions = rowActions(row.original);
          if (actions.length === 0) return null;
          return (
            <Popover.Root>
              <Popover.Trigger asChild>
                <IconButton
                  aria-label="Row actions"
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                  }}
                  className="opacity-70 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </IconButton>
              </Popover.Trigger>
              <Popover.Portal>
                <Popover.Content
                  align="end"
                  sideOffset={4}
                  onClick={(e) => {
                    e.stopPropagation();
                  }}
                  className="z-50 min-w-[160px] rounded-lg border border-border bg-surface p-1 shadow-e4"
                >
                  {actions.map((act) => (
                    <Popover.Close key={act.id} asChild>
                      <button
                        type="button"
                        onClick={() => {
                          act.onSelect(row.original);
                        }}
                        className={cn(
                          'flex w-full items-center rounded-sm px-2.5 py-1.5 text-start text-xs hover:bg-overlay-hover',
                          act.danger ? 'text-danger-text' : 'text-text',
                        )}
                      >
                        {act.label}
                      </button>
                    </Popover.Close>
                  ))}
                </Popover.Content>
              </Popover.Portal>
            </Popover.Root>
          );
        },
      });
    }

    return [...prefixCols, ...columns, ...suffixCols];
  }, [columns, renderExpandedRow, rowActions, rowSelection, selectable]);

  const table = useReactTable({
    data: data as TData[],
    columns: tableColumns,
    ...(getRowId ? { getRowId } : {}),
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      columnPinning,
      rowSelection,
      expanded,
      grouping,
      globalFilter: manualMode ? '' : searchValue,
      pagination: {
        pageIndex: Math.max(0, page - 1),
        pageSize,
      },
    },
    manualPagination: manualMode,
    manualSorting: manualMode,
    manualFiltering: manualMode,
    enableMultiSort: true,
    columnResizeMode: 'onChange',
    onSortingChange: (updater) => {
      const next = typeof updater === 'function' ? updater(sorting) : updater;
      if (onSortingChange) onSortingChange(next);
      else setInternalSorting(next);
    },
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnPinningChange: setColumnPinning,
    onRowSelectionChange: setRowSelection,
    onExpandedChange: setExpanded,
    onGroupingChange: setGrouping,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    getGroupedRowModel: getGroupedRowModel(),
  });

  const rows = table.getRowModel().rows;
  const shouldVirtualize = rows.length > 200;

  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollContainerRef.current,
    estimateSize: () => 44,
    overscan: 8,
    enabled: shouldVirtualize,
  });

  const selectedRows = table.getSelectedRowModel().rows.map((r) => r.original);
  const selectedCount = selectAllAcrossPages
    ? (totalItems ?? data.length)
    : selectedRows.length;
  const resolvedTotalItems = manualMode
    ? (totalItems ?? data.length)
    : table.getFilteredRowModel().rows.length;

  const handleExportCsv = () => {
    const visibleCols = table
      .getVisibleLeafColumns()
      .filter((c) => !c.id.startsWith('__'));
    const headerLine = visibleCols
      .map((col) => escapeCsvCell(typeof col.columnDef.header === 'string' ? col.columnDef.header : col.id))
      .join(',');
    const bodyLines = rows.map((row) =>
      visibleCols
        .map((col) => escapeCsvCell(row.getValue<string | number | boolean | null>(col.id)))
        .join(','),
    );
    const csv = [headerLine, ...bodyLines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = exportFilename;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={cn('space-y-3', className)}>
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          <SearchInput
            value={searchValue}
            placeholder={searchPlaceholder}
            onImmediateChange={(next) => {
              if (!onSearchChange) setInternalSearch(next);
            }}
            onSearchChange={(next) => {
              if (onSearchChange) onSearchChange(next);
              else setInternalSearch(next);
            }}
            containerClassName="w-full sm:w-64"
          />

          {filterDrawerContent ? (
            <Button
              variant="secondary"
              size="md"
              leftIcon={<Filter className="h-4 w-4" />}
              onClick={() => {
                setFilterDrawerOpen(true);
              }}
            >
              <span>Filters</span>
              {activeFilterChips.length > 0 ? (
                <Badge tone="brand" className="ms-1">
                  {activeFilterChips.length}
                </Badge>
              ) : null}
            </Button>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {savedViews.length > 0 || onSaveView ? (
            <Popover.Root>
              <Popover.Trigger asChild>
                <Button variant="outline" size="md" leftIcon={<Bookmark className="h-4 w-4" />}>
                  Views
                </Button>
              </Popover.Trigger>
              <Popover.Portal>
                <Popover.Content
                  align="end"
                  sideOffset={6}
                  className="z-50 w-64 space-y-2 rounded-xl border border-border bg-surface p-2.5 shadow-e4"
                >
                  {savedViews.length > 0 ? (
                    <ul className="space-y-1">
                      {savedViews.map((view) => (
                        <li key={view.id}>
                          <Popover.Close asChild>
                            <button
                              type="button"
                              onClick={() => {
                                if (view.sorting) {
                                  if (onSortingChange) onSortingChange(view.sorting);
                                  else setInternalSorting(view.sorting);
                                }
                                if (view.columnVisibility) {
                                  setColumnVisibility(view.columnVisibility);
                                }
                                if (view.search !== undefined) {
                                  if (onSearchChange) onSearchChange(view.search);
                                  else setInternalSearch(view.search);
                                }
                              }}
                              className="w-full rounded-sm px-2 py-1.5 text-start text-xs font-medium text-text hover:bg-overlay-hover"
                            >
                              {view.name}
                            </button>
                          </Popover.Close>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="px-1 text-xs text-text-3">No saved views yet.</p>
                  )}
                  {onSaveView ? (
                    <div className="flex items-center gap-1.5 border-t border-border-subtle pt-2">
                      <input
                        type="text"
                        value={newViewName}
                        onChange={(e) => {
                          setNewViewName(e.target.value);
                        }}
                        placeholder="View name..."
                        className="h-7 flex-1 rounded-sm border border-border bg-surface-2 px-2 text-xs text-text focus:border-brand focus:outline-none"
                      />
                      <IconButton
                        aria-label="Save view"
                        variant="secondary"
                        size="sm"
                        disabled={!newViewName.trim()}
                        onClick={() => {
                          const trimmed = newViewName.trim();
                          if (!trimmed) return;
                          onSaveView({
                            id: `view-${Date.now()}`,
                            name: trimmed,
                            sorting,
                            columnVisibility,
                            search: searchValue,
                          });
                          setNewViewName('');
                        }}
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </IconButton>
                    </div>
                  ) : null}
                </Popover.Content>
              </Popover.Portal>
            </Popover.Root>
          ) : null}

          <Popover.Root>
            <Popover.Trigger asChild>
              <Button variant="outline" size="md" leftIcon={<Columns3 className="h-4 w-4" />}>
                Columns
              </Button>
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Content
                align="end"
                sideOffset={6}
                className="z-50 w-56 space-y-1 rounded-xl border border-border bg-surface p-2 shadow-e4"
              >
                {table
                  .getAllLeafColumns()
                  .filter((col) => !col.id.startsWith('__') && col.getCanHide())
                  .map((col) => (
                    <div key={col.id} className="rounded-sm px-1.5 py-1 hover:bg-overlay-hover">
                      <Checkbox
                        label={
                          typeof col.columnDef.header === 'string'
                            ? col.columnDef.header
                            : col.id
                        }
                        checked={col.getIsVisible()}
                        onCheckedChange={(checked) => {
                          col.toggleVisibility(checked === true);
                        }}
                      />
                    </div>
                  ))}
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>

          <Button
            variant="outline"
            size="md"
            leftIcon={<Download className="h-4 w-4" />}
            onClick={handleExportCsv}
          >
            Export CSV
          </Button>
        </div>
      </div>

      {/* Active filter chips */}
      {activeFilterChips.length > 0 ? (
        <div className="flex flex-wrap items-center gap-1.5">
          {activeFilterChips.map((chip) => (
            <Tag key={chip.id} tone="brand" onRemove={chip.onRemove}>
              {chip.label}
            </Tag>
          ))}
          {onClearAllFilters ? (
            <button
              type="button"
              onClick={onClearAllFilters}
              className="ms-1 text-xs font-medium text-text-3 hover:text-text"
            >
              Clear all
            </button>
          ) : null}
        </div>
      ) : null}

      {/* Select-all across pages banner */}
      {table.getIsAllPageRowsSelected() &&
      resolvedTotalItems > rows.length &&
      !selectAllAcrossPages ? (
        <div className="flex items-center justify-center gap-2 rounded-lg border border-brand-border bg-brand-subtle px-3 py-2 text-xs text-text">
          <span>
            All <strong className="font-mono tabular-nums">{rows.length}</strong> rows on this page
            are selected.
          </span>
          <button
            type="button"
            onClick={() => {
              setSelectAllAcrossPages(true);
            }}
            className="font-semibold text-brand-text hover:underline"
          >
            Select all {resolvedTotalItems.toLocaleString('en-US')} across pages
          </button>
        </div>
      ) : null}

      {/* Error / Empty / Table surface */}
      {error ? (
        <EmptyState
          variant="error"
          title="Could not load records"
          description={error}
          primaryAction={onRetry ? { label: 'Retry', onClick: onRetry } : undefined}
        />
      ) : loading ? (
        <div className="overflow-hidden rounded-xl border border-border bg-surface">
          <div className="border-b border-border bg-surface-2 px-4 py-3">
            <Skeleton variant="text" className="w-48" />
          </div>
          <div className="divide-y divide-border-subtle">
            {Array.from({ length: 5 }, (_, idx) => (
              <div key={idx} className="flex h-table-row items-center gap-4 px-4">
                <Skeleton variant="rect" className="h-4 w-4" />
                <Skeleton variant="text" className="w-1/4" />
                <Skeleton variant="text" className="w-1/3" />
                <Skeleton variant="text" className="ms-auto w-20" />
              </div>
            ))}
          </div>
        </div>
      ) : rows.length === 0 ? (
        <EmptyState
          variant={activeFilterChips.length > 0 || searchValue ? 'no-results' : 'first-use'}
          title={emptyTitle}
          description={emptyDescription}
          primaryAction={
            onClearAllFilters && (activeFilterChips.length > 0 || searchValue)
              ? { label: 'Clear filters', onClick: onClearAllFilters }
              : undefined
          }
        />
      ) : isMobile && cardListOnMobile ? (
        <div className="space-y-2.5">
          {rows.map((row) => (
            <div
              key={row.id}
              className={cn(
                'rounded-xl border border-border bg-surface p-3.5 shadow-e1',
                row.getIsSelected() && 'border-brand-border bg-brand-subtle/40',
              )}
            >
              {renderMobileCard ? (
                renderMobileCard(row.original)
              ) : (
                <div className="space-y-1.5">
                  {row
                    .getVisibleCells()
                    .filter((c) => !c.column.id.startsWith('__'))
                    .map((cell) => (
                      <div key={cell.id} className="flex items-center justify-between gap-3 text-xs">
                        <span className="text-text-3">
                          {typeof cell.column.columnDef.header === 'string'
                            ? cell.column.columnDef.header
                            : cell.column.id}
                        </span>
                        <span className="font-medium text-text">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </span>
                      </div>
                    ))}
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="relative overflow-hidden rounded-xl border border-border bg-surface shadow-e1">
          {refetching ? (
            <div
              aria-label="Refreshing data"
              className="h-0.5 w-full animate-pulse bg-brand"
            />
          ) : null}

          <div
            ref={scrollContainerRef}
            className={cn('overflow-x-auto', shouldVirtualize && 'max-h-[540px] overflow-y-auto')}
          >
            <table className="w-full border-collapse text-start text-sm">
              <thead className="sticky top-0 z-10 border-b border-border bg-surface-2/95 backdrop-blur-xs">
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr key={headerGroup.id} className="h-10">
                    {headerGroup.headers.map((header) => {
                      const sorted = header.column.getIsSorted();
                      const sortIndex = header.column.getSortIndex();
                      const canSort = header.column.getCanSort();

                      return (
                        <th
                          key={header.id}
                          style={{ width: header.getSize() }}
                          className="group relative select-none px-3 text-start text-xs font-medium text-text-2"
                        >
                          {header.isPlaceholder ? null : canSort ? (
                            <button
                              type="button"
                              onClick={header.column.getToggleSortingHandler()}
                              className="inline-flex items-center gap-1 rounded-xs py-1 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]"
                            >
                              <span>
                                {flexRender(header.column.columnDef.header, header.getContext())}
                              </span>
                              {sorted === 'asc' ? (
                                <ArrowUp className="h-3.5 w-3.5 text-brand-text" aria-hidden="true" />
                              ) : sorted === 'desc' ? (
                                <ArrowDown className="h-3.5 w-3.5 text-brand-text" aria-hidden="true" />
                              ) : (
                                <ArrowUpDown
                                  className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-60"
                                  aria-hidden="true"
                                />
                              )}
                              {sorting.length > 1 && sortIndex >= 0 ? (
                                <span className="font-mono text-[10px] text-brand-text">
                                  {sortIndex + 1}
                                </span>
                              ) : null}
                            </button>
                          ) : (
                            flexRender(header.column.columnDef.header, header.getContext())
                          )}

                          {header.column.getCanResize() ? (
                            <div
                              onMouseDown={header.getResizeHandler()}
                              onTouchStart={header.getResizeHandler()}
                              aria-hidden="true"
                              className="absolute end-0 top-1.5 bottom-1.5 w-1 cursor-col-resize rounded-full bg-transparent opacity-0 transition-opacity hover:bg-brand group-hover:opacity-100"
                            />
                          ) : null}
                        </th>
                      );
                    })}
                  </tr>
                ))}
              </thead>

              <tbody className="divide-y divide-border-subtle">
                {(shouldVirtualize
                  ? rowVirtualizer.getVirtualItems().map((v) => rows[v.index]).filter((r): r is Row<TData> => Boolean(r))
                  : rows
                ).map((row) => (
                  <DataTableRowView
                    key={row.id}
                    row={row}
                    onRowClick={onRowClick}
                    onRowHover={onRowHover}
                    renderExpandedRow={renderExpandedRow}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination */}
      {resolvedTotalItems > 0 ? (
        <Pagination
          page={page}
          pageSize={pageSize}
          totalItems={resolvedTotalItems}
          onPageChange={(nextPage) => {
            if (onPageChange) onPageChange(nextPage);
            else setInternalPage(nextPage);
          }}
          onPageSizeChange={(nextSize) => {
            if (onPageSizeChange) onPageSizeChange(nextSize);
            else {
              setInternalPageSize(nextSize);
              setInternalPage(1);
            }
          }}
        />
      ) : null}

      {/* Floating Bulk Action Bar */}
      <AnimatePresence>
        {selectedCount > 0 && bulkActions.length > 0 ? (
          <m.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: DURATION_S.fast, ease: EASING.out }}
            role="region"
            aria-label="Bulk selection actions"
            className="fixed bottom-5 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-xl border border-border bg-surface px-4 py-2.5 shadow-e3"
          >
            <span className="font-mono text-xs font-semibold tabular-nums text-text">
              {selectedCount} selected
            </span>
            <div className="h-4 w-px bg-border" />
            <div className="flex items-center gap-1.5">
              {bulkActions.map((act) => (
                <Button
                  key={act.id}
                  size="sm"
                  variant={act.tone === 'danger' ? 'destructive' : 'secondary'}
                  onClick={() => {
                    act.onAction(selectedRows, selectAllAcrossPages);
                  }}
                >
                  {act.label}
                </Button>
              ))}
            </div>
            <IconButton
              aria-label="Clear row selection"
              size="sm"
              variant="ghost"
              onClick={() => {
                setRowSelection({});
                setSelectAllAcrossPages(false);
              }}
            >
              <X className="h-3.5 w-3.5" />
            </IconButton>
          </m.div>
        ) : null}
      </AnimatePresence>

      {/* Filters Drawer */}
      {filterDrawerContent ? (
        <Drawer
          open={filterDrawerOpen}
          onOpenChange={setFilterDrawerOpen}
          side="right"
          size="sm"
          title="Filters"
          footer={
            <div className="flex w-full justify-between">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  onClearAllFilters?.();
                }}
              >
                Reset
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  setFilterDrawerOpen(false);
                }}
              >
                Apply
              </Button>
            </div>
          }
        >
          {filterDrawerContent}
        </Drawer>
      ) : null}
    </div>
  );
}

function DataTableRowView<TData>({
  row,
  onRowClick,
  onRowHover,
  renderExpandedRow,
}: {
  row: Row<TData>;
  onRowClick?: ((row: TData) => void) | undefined;
  onRowHover?: ((row: TData) => void) | undefined;
  renderExpandedRow?: ((row: TData) => ReactNode) | undefined;
}) {
  return (
    <>
      <tr
        data-selected={row.getIsSelected() ? 'true' : undefined}
        onClick={() => {
          onRowClick?.(row.original);
        }}
        onMouseEnter={() => {
          onRowHover?.(row.original);
        }}
        className={cn(
          'group h-table-row transition-colors duration-instant',
          onRowClick && 'cursor-pointer',
          row.getIsSelected()
            ? 'bg-overlay-selected hover:bg-brand-subtle'
            : 'hover:bg-overlay-hover',
        )}
      >
        {row.getVisibleCells().map((cell) => (
          <td key={cell.id} className="px-3 text-text">
            {flexRender(cell.column.columnDef.cell, cell.getContext())}
          </td>
        ))}
      </tr>
      {row.getIsExpanded() && renderExpandedRow ? (
        <tr className="bg-surface-2/50">
          <td colSpan={row.getVisibleCells().length} className="px-4 py-3">
            {renderExpandedRow(row.original)}
          </td>
        </tr>
      ) : null}
    </>
  );
}

export interface EditableCellProps {
  value: string;
  schema: z.ZodType<string>;
  onCommit: (next: string) => Promise<void> | void;
}

export function EditableCell({ value, schema, onCommit }: EditableCellProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [cellError, setCellError] = useState<string | null>(null);

  if (!editing) {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setDraft(value);
          setCellError(null);
          setEditing(true);
        }}
        className="rounded-xs px-1 py-0.5 text-start hover:bg-surface-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]"
      >
        {value}
      </button>
    );
  }

  const commit = async () => {
    const parsed = schema.safeParse(draft);
    if (!parsed.success) {
      setCellError(parsed.error.issues[0]?.message ?? 'Invalid value');
      return;
    }
    setEditing(false);
    setCellError(null);
    if (parsed.data !== value) {
      await onCommit(parsed.data);
    }
  };

  return (
    <div className="space-y-0.5">
      <input
        type="text"
        value={draft}
        onClick={(e) => {
          e.stopPropagation();
        }}
        onChange={(e) => {
          setDraft(e.target.value);
        }}
        onBlur={() => {
          void commit();
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            void commit();
          } else if (e.key === 'Escape') {
            setEditing(false);
            setCellError(null);
          }
        }}
        className={cn(
          'h-7 w-full rounded-sm border bg-surface px-2 text-xs text-text focus:outline-none',
          cellError ? 'border-danger-solid' : 'border-brand',
        )}
      />
      {cellError ? <p className="text-[10px] text-danger-text">{cellError}</p> : null}
    </div>
  );
}
