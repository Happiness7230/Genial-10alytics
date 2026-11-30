import {
  BarChart3,
  Download,
  HelpCircle,
  Scale,
  Table2,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { Tooltip } from '@/components/ui/Tooltip';
import { cn } from '@/lib/cn';
import { escapeCsvCell } from '@/lib/security';

export interface GlossaryEntry {
  term: string;
  definition: string;
}

export function GlossaryHint({ entry }: { entry: GlossaryEntry }) {
  return (
    <Tooltip content={entry.definition}>
      <button
        type="button"
        title={`${entry.term}: ${entry.definition}`}
        aria-label={`Definition for ${entry.term}: ${entry.definition}`}
        className="inline-flex h-5 w-5 items-center justify-center rounded-full text-text-3 transition-colors hover:bg-overlay-hover hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]"
      >
        <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </Tooltip>
  );
}

export function CompassStatCard({
  label,
  value,
  sublabel,
  tone = 'neutral',
  glossary,
  loading = false,
  className,
}: {
  label: string;
  value: string;
  sublabel: string;
  tone?: 'brand' | 'success' | 'warning' | 'danger' | 'neutral' | undefined;
  glossary?: GlossaryEntry | undefined;
  loading?: boolean | undefined;
  className?: string | undefined;
}) {
  if (loading) {
    return (
      <Card className={cn('space-y-2', className)}>
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-8 w-24" />
        <Skeleton className="h-3.5 w-44" />
      </Card>
    );
  }

  return (
    <Card
      title={glossary ? `${glossary.term}: ${glossary.definition}` : undefined}
      className={cn('flex flex-col justify-between gap-2', className)}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-medium text-text-2">{label}</span>
        {glossary ? <GlossaryHint entry={glossary} /> : null}
      </div>

      <div className="flex items-baseline justify-between gap-2">
        <span className="font-mono text-2xl font-semibold tracking-tight tabular-nums text-text">
          {value}
        </span>
        <Badge tone={tone} size="sm">
          {tone === 'danger'
            ? 'Critical'
            : tone === 'warning'
              ? 'Elevated'
              : tone === 'success'
                ? 'Recovered'
                : 'Evidence'}
        </Badge>
      </div>

      <p className="text-xs text-text-3">{sublabel}</p>
    </Card>
  );
}

export function CompassChartCard({
  title,
  subtitle,
  glossary,
  height = 280,
  loading = false,
  error,
  onRetry,
  csvFilename,
  tableColumns,
  tableRows,
  headerExtra,
  children,
  className,
}: {
  title: string;
  subtitle?: string | undefined;
  glossary?: GlossaryEntry | undefined;
  height?: number | undefined;
  loading?: boolean | undefined;
  error?: string | undefined;
  onRetry?: (() => void) | undefined;
  csvFilename?: string | undefined;
  tableColumns?: readonly { key: string; label: string }[] | undefined;
  tableRows?: readonly Record<string, string | number>[] | undefined;
  headerExtra?: ReactNode | undefined;
  children: ReactNode;
  className?: string | undefined;
}) {
  const [showTable, setShowTable] = useState(false);

  const exportCsv = () => {
    if (!csvFilename || !tableColumns || !tableRows) return;
    const headerLine = tableColumns.map((c) => escapeCsvCell(c.label)).join(',');
    const bodyLines = tableRows.map((row) =>
      tableColumns.map((c) => escapeCsvCell(row[c.key] ?? '')).join(','),
    );
    const blob = new Blob([[headerLine, ...bodyLines].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = csvFilename;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section
      aria-label={title}
      className={cn(
        'flex flex-col rounded-xl border border-border bg-surface p-5 shadow-e1',
        className,
      )}
    >
      <header
        title={glossary ? `${glossary.term}: ${glossary.definition}` : title}
        className="mb-4 flex flex-wrap items-start justify-between gap-3"
      >
        <div className="min-w-0 flex-1 space-y-0.5">
          <div className="flex items-center gap-1.5">
            <h2 className="text-sm font-semibold text-text">{title}</h2>
            {glossary ? <GlossaryHint entry={glossary} /> : null}
          </div>
          {subtitle ? <p className="text-xs text-text-3">{subtitle}</p> : null}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {headerExtra}
          {tableColumns && tableRows && tableRows.length > 0 && !loading && !error ? (
            <>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                aria-pressed={showTable}
                leftIcon={
                  showTable ? (
                    <BarChart3 className="h-3.5 w-3.5" />
                  ) : (
                    <Table2 className="h-3.5 w-3.5" />
                  )
                }
                onClick={() => {
                  setShowTable((prev) => !prev);
                }}
              >
                {showTable ? 'Chart' : 'Data'}
              </Button>
              {csvFilename ? (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  aria-label={`Export ${title} CSV`}
                  leftIcon={<Download className="h-3.5 w-3.5" />}
                  onClick={exportCsv}
                >
                  CSV
                </Button>
              ) : null}
            </>
          ) : null}
        </div>
      </header>

      {loading ? (
        <Skeleton style={{ height }} className="w-full rounded-lg" />
      ) : error ? (
        <Alert
          tone="danger"
          title="Unable to load chart dataset"
          description={error}
          action={onRetry ? { label: 'Retry', onClick: onRetry } : undefined}
        />
      ) : showTable && tableColumns && tableRows ? (
        <div
          style={{ maxHeight: height }}
          className="overflow-auto rounded-lg border border-border-subtle"
        >
          <table className="w-full border-collapse text-start text-xs">
            <thead className="sticky top-0 bg-surface-2 text-text-2">
              <tr className="border-b border-border">
                {tableColumns.map((col) => (
                  <th key={col.key} className="px-3 py-2 font-medium">
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {tableRows.map((row, idx) => (
                <tr key={idx} className="hover:bg-overlay-hover">
                  {tableColumns.map((col, colIdx) => (
                    <td
                      key={col.key}
                      className={cn(
                        'px-3 py-2',
                        colIdx === 0
                          ? 'font-medium text-text'
                          : 'font-mono tabular-nums text-text-2',
                      )}
                    >
                      {String(row[col.key] ?? '')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={{ height }} className="w-full min-w-[220px]">
          {children}
        </div>
      )}
    </section>
  );
}

export function CompassScreenTabs({
  activeScreen,
}: {
  activeScreen: 'shock' | 'workforce' | 'efficiency';
}) {
  const navigate = useNavigate();
  const tabs = [
    {
      id: 'shock',
      label: '1. Shock & Recovery',
      tag: 'Capacity',
      to: '/compass/shock-recovery',
    },
    {
      id: 'workforce',
      label: '2. Workforce Strain',
      tag: 'Supply',
      to: '/compass/workforce-strain',
    },
    {
      id: 'efficiency',
      label: '3. Efficiency Levers',
      tag: 'Waste',
      to: '/compass/efficiency-levers',
    },
  ] as const;

  return (
    <nav aria-label="Capacity Compass screens" className="flex flex-wrap items-center gap-2">
      {tabs.map((tab) => {
        const active = tab.id === activeScreen;
        return (
          <button
            key={tab.id}
            type="button"
            aria-current={active ? 'page' : undefined}
            onClick={() => {
              void navigate(tab.to);
            }}
            className={cn(
              'inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]',
              active
                ? 'border-brand-border bg-brand-subtle text-brand-text'
                : 'border-border bg-surface text-text-2 hover:bg-overlay-hover hover:text-text',
            )}
          >
            <span>{tab.label}</span>
            <span className="rounded-xs bg-surface-2 px-1.5 py-0.5 text-[10px] font-medium text-text-3">
              {tab.tag}
            </span>
          </button>
        );
      })}
    </nav>
  );
}

export function MethodologyNote() {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-lg border border-border-subtle bg-surface-2/70 px-3.5 py-2 text-xs text-text-2">
      <span className="inline-flex items-center gap-1.5 font-medium text-text">
        <Scale className="h-3.5 w-3.5 text-brand-text" aria-hidden="true" />
        Normalized Board Evidence (5,936 rows distilled)
      </span>
      <span>
        <strong>Population-weighted:</strong> small rural facilities cannot skew national averages.
      </span>
      <span>
        <strong>Z-scored Waste Index:</strong> accounts for baseline spend &amp; stay differences across income tiers.
      </span>
    </div>
  );
}
