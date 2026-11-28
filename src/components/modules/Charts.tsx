import { BarChart3, Table2 } from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/lib/cn';

export const VIZ_COLORS = [
  'var(--viz-1)',
  'var(--viz-2)',
  'var(--viz-3)',
  'var(--viz-4)',
  'var(--viz-5)',
  'var(--viz-6)',
  'var(--viz-7)',
  'var(--viz-8)',
] as const;

export interface ChartSeries {
  key: string;
  label: string;
  color?: string | undefined;
}

export type ChartDatum = Record<string, string | number>;

interface BaseChartCardProps {
  title: string;
  description?: string | undefined;
  data: readonly ChartDatum[];
  xKey: string;
  series: readonly ChartSeries[];
  height?: number | undefined;
  loading?: boolean | undefined;
  error?: string | undefined;
  onRetry?: (() => void) | undefined;
  valueFormatter?: ((val: number) => string) | undefined;
  headerAction?: ReactNode | undefined;
  className?: string | undefined;
}

interface CustomTooltipPayloadItem {
  name?: string | number | undefined;
  value?: string | number | undefined;
  color?: string | undefined;
  dataKey?: string | number | undefined;
}

function StudioChartTooltip({
  active,
  payload,
  label,
  valueFormatter,
}: {
  active?: boolean | undefined;
  payload?: readonly CustomTooltipPayloadItem[] | undefined;
  label?: string | number | undefined;
  valueFormatter?: ((val: number) => string) | undefined;
}) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="min-w-[148px] rounded-lg border border-border bg-surface px-3 py-2 text-xs shadow-e4">
      {label !== undefined ? (
        <div className="mb-1.5 border-b border-border-subtle pb-1 font-medium text-text">
          {String(label)}
        </div>
      ) : null}
      <div className="space-y-1">
        {payload.map((entry, idx) => {
          const numVal = typeof entry.value === 'number' ? entry.value : Number(entry.value ?? 0);
          const formatted = valueFormatter ? valueFormatter(numVal) : numVal.toLocaleString();
          return (
            <div key={String(entry.dataKey ?? idx)} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-text-2">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: entry.color ?? VIZ_COLORS[idx % VIZ_COLORS.length] }}
                />
                <span>{String(entry.name ?? entry.dataKey ?? '')}</span>
              </span>
              <span className="font-mono font-medium tabular-nums text-text">{formatted}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ChartCardShell({
  title,
  description,
  series,
  data,
  xKey,
  height = 240,
  loading = false,
  error,
  onRetry,
  valueFormatter,
  headerAction,
  className,
  children,
}: BaseChartCardProps & { children: ReactNode }) {
  const [tableView, setTableView] = useState(false);

  return (
    <section
      aria-label={title}
      className={cn(
        'flex flex-col rounded-xl border border-border bg-surface p-5 shadow-e1',
        className,
      )}
    >
      <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-text">{title}</h3>
          {description ? <p className="mt-0.5 text-xs text-text-3">{description}</p> : null}
        </div>

        <div className="flex items-center gap-2">
          {headerAction}
          {data.length > 0 && !loading && !error ? (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              aria-pressed={tableView}
              leftIcon={tableView ? <BarChart3 className="h-3.5 w-3.5" /> : <Table2 className="h-3.5 w-3.5" />}
              onClick={() => {
                setTableView((prev) => !prev);
              }}
            >
              {tableView ? 'Chart' : 'Table'}
            </Button>
          ) : null}
        </div>
      </header>

      {series.length > 0 && !loading && !error ? (
        <ul className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-text-2">
          {series.map((s, idx) => (
            <li key={s.key} className="flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-xs"
                style={{ backgroundColor: s.color ?? VIZ_COLORS[idx % VIZ_COLORS.length] }}
              />
              <span>{s.label}</span>
            </li>
          ))}
        </ul>
      ) : null}

      {loading ? (
        <div style={{ height }} className="flex flex-col justify-end gap-2">
          <Skeleton className="h-full w-full rounded-lg" />
        </div>
      ) : error ? (
        <Alert
          tone="danger"
          title="Unable to load chart data"
          description={error}
          action={onRetry ? { label: 'Retry', onClick: onRetry } : undefined}
        />
      ) : data.length === 0 ? (
        <div style={{ minHeight: height }} className="flex items-center justify-center">
          <EmptyState
            variant="no-results"
            title="No data in range"
            description="Adjust your filters or date range to populate this visualization."
          />
        </div>
      ) : tableView ? (
        <div style={{ maxHeight: height }} className="overflow-auto rounded-lg border border-border-subtle">
          <table className="w-full border-collapse text-start text-xs">
            <thead className="sticky top-0 bg-surface-2 text-text-2">
              <tr className="border-b border-border">
                <th className="px-3 py-2 font-medium">{xKey}</th>
                {series.map((s) => (
                  <th key={s.key} className="px-3 py-2 text-end font-medium">
                    {s.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {data.map((row, idx) => (
                <tr key={String(row[xKey] ?? idx)}>
                  <td className="px-3 py-2 font-medium text-text">{String(row[xKey] ?? '')}</td>
                  {series.map((s) => {
                    const raw = row[s.key];
                    const num = typeof raw === 'number' ? raw : Number(raw ?? 0);
                    return (
                      <td key={s.key} className="px-3 py-2 text-end font-mono tabular-nums text-text-2">
                        {valueFormatter ? valueFormatter(num) : num.toLocaleString()}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={{ height }} className="w-full min-w-[240px]">
          {children}
        </div>
      )}
    </section>
  );
}

export function AreaChartCard(props: BaseChartCardProps) {
  const { data, xKey, series, height = 240, valueFormatter } = props;
  const gradPrefix = useId().replace(/:/g, '');

  return (
    <ChartCardShell {...props}>
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={[...data]} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
          <defs>
            {series.map((s, idx) => {
              const color = s.color ?? VIZ_COLORS[idx % VIZ_COLORS.length] ?? 'var(--viz-1)';
              return (
                <linearGradient key={s.key} id={`${gradPrefix}-${idx}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={color} stopOpacity={0.22} />
                  <stop offset="95%" stopColor={color} stopOpacity={0.01} />
                </linearGradient>
              );
            })}
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
          <XAxis
            dataKey={xKey}
            tick={{ fill: 'var(--text-3)', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: 'var(--text-3)', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={44}
            tickFormatter={(val: number) => (valueFormatter ? valueFormatter(val) : String(val))}
          />
          <RechartsTooltip
            content={<StudioChartTooltip valueFormatter={valueFormatter} />}
          />
          {series.map((s, idx) => {
            const color = s.color ?? VIZ_COLORS[idx % VIZ_COLORS.length] ?? 'var(--viz-1)';
            return (
              <Area
                key={s.key}
                type="monotone"
                dataKey={s.key}
                name={s.label}
                stroke={color}
                strokeWidth={2}
                fillOpacity={1}
                fill={`url(#${gradPrefix}-${idx})`}
              />
            );
          })}
        </AreaChart>
      </ResponsiveContainer>
    </ChartCardShell>
  );
}

export function BarChartCard(
  props: BaseChartCardProps & { stacked?: boolean | undefined },
) {
  const { data, xKey, series, height = 240, stacked = false, valueFormatter } = props;
  return (
    <ChartCardShell {...props}>
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={[...data]} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
          <XAxis
            dataKey={xKey}
            tick={{ fill: 'var(--text-3)', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: 'var(--text-3)', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={44}
            tickFormatter={(val: number) => (valueFormatter ? valueFormatter(val) : String(val))}
          />
          <RechartsTooltip content={<StudioChartTooltip valueFormatter={valueFormatter} />} />
          {series.map((s, idx) => (
            <Bar
              key={s.key}
              dataKey={s.key}
              name={s.label}
              {...(stacked ? { stackId: 'stack' } : {})}
              fill={s.color ?? VIZ_COLORS[idx % VIZ_COLORS.length] ?? 'var(--viz-1)'}
              radius={[4, 4, 0, 0]}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </ChartCardShell>
  );
}

export function LineChartCard(props: BaseChartCardProps) {
  const { data, xKey, series, height = 240, valueFormatter } = props;
  return (
    <ChartCardShell {...props}>
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={[...data]} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
          <XAxis
            dataKey={xKey}
            tick={{ fill: 'var(--text-3)', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: 'var(--text-3)', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={44}
            tickFormatter={(val: number) => (valueFormatter ? valueFormatter(val) : String(val))}
          />
          <RechartsTooltip content={<StudioChartTooltip valueFormatter={valueFormatter} />} />
          {series.map((s, idx) => (
            <Line
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.label}
              stroke={s.color ?? VIZ_COLORS[idx % VIZ_COLORS.length] ?? 'var(--viz-1)'}
              strokeWidth={2}
              dot={{ r: 2.5 }}
              activeDot={{ r: 4.5 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </ChartCardShell>
  );
}

export interface DonutSlice {
  name: string;
  value: number;
  color?: string | undefined;
}

export function DonutChartCard({
  title,
  description,
  slices,
  height = 220,
  loading = false,
  valueFormatter,
  className,
}: {
  title: string;
  description?: string | undefined;
  slices: readonly DonutSlice[];
  height?: number | undefined;
  loading?: boolean | undefined;
  valueFormatter?: ((val: number) => string) | undefined;
  className?: string | undefined;
}) {
  const total = slices.reduce((acc, item) => acc + item.value, 0);

  return (
    <section
      aria-label={title}
      className={cn('rounded-xl border border-border bg-surface p-5 shadow-e1', className)}
    >
      <header className="mb-4">
        <h3 className="text-sm font-semibold text-text">{title}</h3>
        {description ? <p className="mt-0.5 text-xs text-text-3">{description}</p> : null}
      </header>

      {loading ? (
        <Skeleton className="h-[200px] w-full rounded-lg" />
      ) : slices.length === 0 ? (
        <EmptyState variant="no-results" title="No segments" description="No categorical data available." />
      ) : (
        <div className="grid items-center gap-4 sm:grid-cols-2">
          <div style={{ height }} className="relative min-w-[160px]">
            <ResponsiveContainer width="100%" height={height}>
              <PieChart>
                <Pie
                  data={[...slices]}
                  dataKey="value"
                  nameKey="name"
                  innerRadius="62%"
                  outerRadius="86%"
                  paddingAngle={2}
                  stroke="var(--surface)"
                  strokeWidth={2}
                >
                  {slices.map((slice, idx) => (
                    <Cell
                      key={slice.name}
                      fill={slice.color ?? VIZ_COLORS[idx % VIZ_COLORS.length] ?? 'var(--viz-1)'}
                    />
                  ))}
                </Pie>
                <RechartsTooltip content={<StudioChartTooltip valueFormatter={valueFormatter} />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-caption uppercase tracking-wider text-text-3">Total</span>
              <span className="font-mono text-lg font-semibold tabular-nums text-text">
                {valueFormatter ? valueFormatter(total) : total.toLocaleString()}
              </span>
            </div>
          </div>

          <ul className="space-y-2 text-xs">
            {slices.map((slice, idx) => {
              const pct = total > 0 ? Math.round((slice.value / total) * 100) : 0;
              return (
                <li key={slice.name} className="flex items-center justify-between gap-2">
                  <span className="flex min-w-0 items-center gap-2 text-text-2">
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 shrink-0 rounded-xs"
                      style={{
                        backgroundColor:
                          slice.color ?? VIZ_COLORS[idx % VIZ_COLORS.length] ?? 'var(--viz-1)',
                      }}
                    />
                    <span className="truncate">{slice.name}</span>
                  </span>
                  <span className="shrink-0 font-mono tabular-nums text-text">
                    {valueFormatter ? valueFormatter(slice.value) : slice.value.toLocaleString()}{' '}
                    <span className="text-text-3">({pct}%)</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}

export function Sparkline({
  values,
  color = 'var(--viz-1)',
  width = 96,
  height = 28,
  label = 'Trend sparkline',
}: {
  values: readonly number[];
  color?: string | undefined;
  width?: number | undefined;
  height?: number | undefined;
  label?: string | undefined;
}) {
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const points = values
    .map((val, idx) => {
      const x = (idx / (values.length - 1)) * width;
      const y = height - ((val - min) / span) * (height - 4) - 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={label}
      className="overflow-visible"
    >
      <polyline
        fill="none"
        stroke={color}
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}
