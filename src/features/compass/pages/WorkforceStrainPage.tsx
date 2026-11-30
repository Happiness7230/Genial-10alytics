import { useEffect, useMemo, useState } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts';
import { VIZ_COLORS } from '@/components/modules/Charts';
import { Alert } from '@/components/ui/Alert';
import { Select } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { AiCopilotButton } from '../components/AiBoardCopilotDrawer';
import {
  CompassChartCard,
  CompassStatCard,
  MethodologyPopover,
} from '../components/CompassShared';
import {
  useBurnoutTrendData,
  useCompassNumbers,
  useWorkforceScatterData,
} from '../hooks/useCompassData';
import { COMPASS_GLOSSARY } from '../schemas/compass.schema';
import { useCopilotStore } from '../store/copilotStore';

interface ScatterTooltipPayload {
  payload?: {
    country?: string;
    survey_year?: number;
    vacancy_rate_pct?: number;
    burnout_index?: number;
    income_group?: string;
  };
}

function WorkforceScatterTooltip({
  active,
  payload,
}: {
  active?: boolean | undefined;
  payload?: readonly ScatterTooltipPayload[] | undefined;
}) {
  const pt = payload?.[0]?.payload;
  if (!active || !pt) return null;
  return (
    <div className="min-w-[172px] rounded-lg border border-border bg-surface px-3 py-2 text-xs shadow-e4">
      <div className="mb-1 border-b border-border-subtle pb-1 font-semibold text-text">
        {pt.country} · {pt.survey_year}
      </div>
      <div className="space-y-1 text-text-2">
        <div className="flex justify-between gap-4">
          <span>Vacancy Rate</span>
          <span className="font-mono font-medium tabular-nums text-text">
            {pt.vacancy_rate_pct?.toFixed(1)}%
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span>Burnout Index</span>
          <span className="font-mono font-medium tabular-nums text-text">
            {pt.burnout_index?.toFixed(1)}
          </span>
        </div>
        <div className="pt-0.5 text-[11px] text-text-3">{pt.income_group}</div>
      </div>
    </div>
  );
}

interface LineTooltipItem {
  name?: string | number | undefined;
  value?: string | number | undefined;
  color?: string | undefined;
  dataKey?: string | number | undefined;
}

function BurnoutLineTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean | undefined;
  payload?: readonly LineTooltipItem[] | undefined;
  label?: string | number | undefined;
}) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="min-w-[164px] rounded-lg border border-border bg-surface px-3 py-2 text-xs shadow-e4">
      <div className="mb-1.5 border-b border-border-subtle pb-1 font-medium text-text">
        {String(label ?? '')}
      </div>
      <div className="space-y-1">
        {payload.map((entry, idx) => {
          const val = typeof entry.value === 'number' ? entry.value : Number(entry.value ?? 0);
          return (
            <div key={String(entry.dataKey ?? idx)} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-text-2">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: entry.color ?? VIZ_COLORS[idx % VIZ_COLORS.length] }}
                />
                <span>{String(entry.name ?? '')}</span>
              </span>
              <span className="font-mono font-medium tabular-nums text-text">{val.toFixed(1)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function WorkforceStrainPage() {
  const [incomeGroup, setIncomeGroup] = useState<string>('all');
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [highlightGbr, setHighlightGbr] = useState<boolean>(true);

  const numbersQuery = useCompassNumbers();
  const scatterQuery = useWorkforceScatterData();
  const trendQuery = useBurnoutTrendData();

  const incomeOptions = useMemo(() => {
    const groups = new Set<string>();
    for (const p of scatterQuery.data?.points ?? []) {
      groups.add(p.income_group);
    }
    return [
      { value: 'all', label: 'All income groups' },
      ...Array.from(groups).map((g) => ({ value: g, label: g })),
    ];
  }, [scatterQuery.data]);

  const yearOptions = useMemo(() => {
    const years = new Set<number>();
    for (const p of scatterQuery.data?.points ?? []) {
      years.add(p.survey_year);
    }
    return [
      { value: 'all', label: 'All years (2018–2024)' },
      ...Array.from(years)
        .sort((a, b) => a - b)
        .map((y) => ({ value: String(y), label: String(y) })),
    ];
  }, [scatterQuery.data]);

  const filteredPoints = useMemo(() => {
    const pts = scatterQuery.data?.points ?? [];
    return pts.filter((pt) => {
      if (incomeGroup !== 'all' && pt.income_group !== incomeGroup) return false;
      if (yearFilter !== 'all' && String(pt.survey_year) !== yearFilter) return false;
      return true;
    });
  }, [incomeGroup, scatterQuery.data, yearFilter]);

  const gbrPoints = useMemo(
    () => (highlightGbr ? filteredPoints.filter((p) => p.country === 'GBR') : []),
    [filteredPoints, highlightGbr],
  );
  const peerPoints = useMemo(
    () => (highlightGbr ? filteredPoints.filter((p) => p.country !== 'GBR') : filteredPoints),
    [filteredPoints, highlightGbr],
  );

  const summaryStats = useMemo(() => {
    if (filteredPoints.length === 0) {
      return { avgVacancy: '0.0%', avgBurnout: '0.0' };
    }
    const vSum = filteredPoints.reduce((acc, p) => acc + p.vacancy_rate_pct, 0);
    const bSum = filteredPoints.reduce((acc, p) => acc + p.burnout_index, 0);
    return {
      avgVacancy: `${(vSum / filteredPoints.length).toFixed(1)}%`,
      avgBurnout: (bSum / filteredPoints.length).toFixed(1),
    };
  }, [filteredPoints]);

  const burnoutChartData = useMemo(() => {
    const rows = trendQuery.data?.series ?? [];
    const byYear = new Map<number, { survey_year: number; uk?: number; peer?: number }>();
    for (const r of rows) {
      const curr = byYear.get(r.survey_year) ?? { survey_year: r.survey_year };
      if (r.group_name === 'United Kingdom') {
        curr.uk = Number(r.avg_burnout.toFixed(1));
      } else {
        curr.peer = Number(r.avg_burnout.toFixed(1));
      }
      byYear.set(r.survey_year, curr);
    }
    return Array.from(byYear.values()).sort((a, b) => a.survey_year - b.survey_year);
  }, [trendQuery.data]);

  const n = numbersQuery.data;
  const setActiveContext = useCopilotStore((s) => s.setActiveContext);

  useEffect(() => {
    const corr = n?.['05_workforce'].vacancy_burnout_corr ?? 0.58;
    const ukPeak = n?.['05_workforce'].uk_peak_burnout_val ?? 74.1;
    const ukPeakYear = n?.['05_workforce'].uk_peak_burnout_year ?? 2022;

    setActiveContext({
      screenId: 'workforce-strain',
      screenTitle: 'Workforce Strain',
      boardQuestion: 'Board Question 2: Should we spend on hiring, or is our staff burnt out?',
      activeFilters: {
        incomeGroup,
        year: yearFilter,
        highlightGbr: highlightGbr ? 'Yes' : 'No',
      },
      kpis: [
        {
          label: 'Vacancy & Burnout Correlation',
          value: corr.toFixed(2),
          sublabel: `${scatterQuery.data?.points.length.toLocaleString() ?? '1,484'} observations`,
          source: 'numbers.json (05_workforce)',
        },
        {
          label: 'UK Burnout Peak',
          value: ukPeak.toFixed(1),
          sublabel: `Peaked in ${ukPeakYear}`,
          source: 'numbers.json (05_workforce)',
        },
        {
          label: 'Filtered Mean Vacancy Rate',
          value: summaryStats.avgVacancy,
          sublabel: `${filteredPoints.length.toLocaleString()} observations`,
          source: 'workforce-scatter.json (filtered)',
        },
        {
          label: 'Filtered Mean Burnout Index',
          value: summaryStats.avgBurnout,
          sublabel: '0–100 exhaustion scale',
          source: 'workforce-scatter.json (filtered)',
        },
      ],
      metricsSummary: {
        filtered_observations: filteredPoints.length,
        vacancy_burnout_corr: corr,
        uk_peak_burnout_val: ukPeak,
        uk_peak_burnout_year: ukPeakYear,
        filtered_mean_vacancy: summaryStats.avgVacancy,
        filtered_mean_burnout: summaryStats.avgBurnout,
      },
      sampleRows: filteredPoints.slice(0, 6).map((p) => ({
        country: p.country,
        survey_year: p.survey_year,
        vacancy_rate_pct: Number(p.vacancy_rate_pct.toFixed(1)),
        burnout_index: Number(p.burnout_index.toFixed(1)),
      })),
    });
  }, [
    filteredPoints,
    highlightGbr,
    incomeGroup,
    n,
    scatterQuery.data?.points.length,
    setActiveContext,
    summaryStats.avgBurnout,
    summaryStats.avgVacancy,
    yearFilter,
  ]);

  return (
    <div className="space-y-6">
      {/* Compact Page Header with Title, Methodology & Filters on the Right */}
      <header className="flex flex-col gap-4 border-b border-border pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1
              tabIndex={-1}
              data-page-heading="true"
              className="text-xl font-bold tracking-tight text-text focus:outline-none sm:text-2xl"
            >
              Workforce Strain
            </h1>
            <MethodologyPopover />
            <AiCopilotButton />
          </div>
          <p className="max-w-2xl text-xs text-text-2 sm:text-sm">
            Board Question 2: Should we spend on hiring, or is our staff burnt out? Vacancies and burnout show a strong 0.58 correlation across 1,484 observations.
          </p>
        </div>

        {/* Compact Right-Aligned Page Filters */}
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="w-40 sm:w-44">
            <Select
              size="sm"
              aria-label="Filter by income group"
              value={incomeGroup}
              onValueChange={setIncomeGroup}
              options={incomeOptions}
            />
          </div>
          <div className="w-36 sm:w-40">
            <Select
              size="sm"
              aria-label="Filter by survey year"
              value={yearFilter}
              onValueChange={setYearFilter}
              options={yearOptions}
            />
          </div>
          <Switch
            label="Highlight UK (GBR)"
            checked={highlightGbr}
            onCheckedChange={setHighlightGbr}
          />
        </div>
      </header>

      {/* Compact Board Recommendation */}
      <Alert
        tone="info"
        className="py-2.5 px-3.5"
        title="Board Recommendation: Invest in retention, not just recruitment"
        description="Because vacancy rates and staff burnout move together (r = 0.58), spending millions on international hiring alone will not stop burnout-driven turnover unless the underlying retention & vacancy gap is closed."
      />

      {/* 4 Equal-Height Stat Cards (4 cols on desktop, 2 on tablet, 1 on mobile) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <CompassStatCard
          label="Vacancy & Burnout Correlation"
          value={n ? n['05_workforce'].vacancy_burnout_corr.toFixed(2) : '0.58'}
          sublabel={`Across ${scatterQuery.data?.points.length.toLocaleString() ?? '1,484'} region-year observations`}
          tone="warning"
          statusText="Evidence"
          glossary={COMPASS_GLOSSARY.vacancyRate}
          loading={numbersQuery.isLoading}
        />
        <CompassStatCard
          label="UK Burnout Peak"
          value={n ? n['05_workforce'].uk_peak_burnout_val.toFixed(1) : '74.1'}
          sublabel={`Peaked in ${n?.['05_workforce'].uk_peak_burnout_year ?? 2022} (0–100 scale)`}
          tone="danger"
          glossary={COMPASS_GLOSSARY.burnoutIndex}
          loading={numbersQuery.isLoading}
        />
        <CompassStatCard
          label="Filtered Mean Vacancy Rate"
          value={summaryStats.avgVacancy}
          sublabel={`${filteredPoints.length.toLocaleString()} matching observations`}
          tone="neutral"
          statusText="Average"
          glossary={COMPASS_GLOSSARY.vacancyRate}
          loading={scatterQuery.isLoading}
        />
        <CompassStatCard
          label="Filtered Mean Burnout Index"
          value={summaryStats.avgBurnout}
          sublabel="Higher score = greater exhaustion"
          tone="neutral"
          statusText="Index"
          glossary={COMPASS_GLOSSARY.burnoutIndex}
          loading={scatterQuery.isLoading}
        />
      </div>

      {/* Charts Grid: Scatter Plot (8 cols) + Burnout Trend (4 cols) */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <CompassChartCard
          title="Staff Vacancy Rate (%) vs Burnout Index (r = 0.58)"
          subtitle="Each point is one region-year survey observation. Higher vacancy gaps correspond directly to higher burnout."
          glossary={COMPASS_GLOSSARY.vacancyRate}
          height={340}
          loading={scatterQuery.isLoading}
          error={scatterQuery.error ? 'Could not load workforce-scatter.json' : undefined}
          onRetry={() => {
            void scatterQuery.refetch();
          }}
          csvFilename="workforce-strain-scatter.csv"
          tableColumns={[
            { key: 'country', label: 'Country' },
            { key: 'survey_year', label: 'Year' },
            { key: 'income_group', label: 'Income Group' },
            { key: 'vacancy_rate_pct', label: 'Vacancy %' },
            { key: 'burnout_index', label: 'Burnout Index' },
          ]}
          tableRows={filteredPoints.slice(0, 150)}
          className="xl:col-span-8"
        >
          <ResponsiveContainer width="100%" height={340}>
            <ScatterChart margin={{ top: 10, right: 16, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
              <XAxis
                type="number"
                dataKey="vacancy_rate_pct"
                name="Vacancy Rate"
                unit="%"
                tick={{ fill: 'var(--text-3)', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                type="number"
                dataKey="burnout_index"
                name="Burnout Index"
                domain={[35, 90]}
                tick={{ fill: 'var(--text-3)', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={38}
              />
              <ZAxis range={[22, 22]} />
              <RechartsTooltip content={<WorkforceScatterTooltip />} />
              <Legend
                verticalAlign="top"
                align="right"
                iconType="circle"
                wrapperStyle={{ fontSize: 12, paddingBottom: 8 }}
              />
              <Scatter
                name="Peer Regions"
                data={peerPoints}
                fill="var(--viz-2)"
                fillOpacity={0.35}
                isAnimationActive={false}
              />
              {gbrPoints.length > 0 ? (
                <Scatter
                  name="United Kingdom (GBR)"
                  data={gbrPoints}
                  fill="var(--viz-4)"
                  fillOpacity={0.95}
                  isAnimationActive={false}
                />
              ) : null}
            </ScatterChart>
          </ResponsiveContainer>
        </CompassChartCard>

        <CompassChartCard
          title="Burnout Trend: UK vs High-Income Peers"
          subtitle="UK burnout peaked in 2022 at 74.1 and remains structurally elevated above high-income peers."
          glossary={COMPASS_GLOSSARY.burnoutIndex}
          height={340}
          loading={trendQuery.isLoading}
          error={trendQuery.error ? 'Could not load burnout-trend.json' : undefined}
          onRetry={() => {
            void trendQuery.refetch();
          }}
          csvFilename="burnout-trend.csv"
          tableColumns={[
            { key: 'survey_year', label: 'Year' },
            { key: 'uk', label: 'United Kingdom' },
            { key: 'peer', label: 'Other High Income' },
          ]}
          tableRows={burnoutChartData.map((r) => ({
            survey_year: r.survey_year,
            uk: r.uk ?? 0,
            peer: r.peer ?? 0,
          }))}
          className="xl:col-span-4"
        >
          <ResponsiveContainer width="100%" height={340}>
            <LineChart data={burnoutChartData} margin={{ top: 10, right: 16, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
              <XAxis
                dataKey="survey_year"
                tick={{ fill: 'var(--text-3)', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                domain={[54, 78]}
                tick={{ fill: 'var(--text-3)', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={38}
              />
              <RechartsTooltip content={<BurnoutLineTooltip />} />
              <Legend
                verticalAlign="top"
                align="right"
                iconType="circle"
                wrapperStyle={{ fontSize: 12, paddingBottom: 8 }}
              />
              <ReferenceLine y={74.1} stroke="var(--danger-solid)" strokeDasharray="3 3" />
              <Line
                type="monotone"
                dataKey="uk"
                name="United Kingdom"
                stroke="var(--viz-4)"
                strokeWidth={2.5}
                dot={{ r: 3.5 }}
                activeDot={{ r: 5 }}
              />
              <Line
                type="monotone"
                dataKey="peer"
                name="Other High Income"
                stroke="var(--viz-1)"
                strokeWidth={2}
                dot={{ r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CompassChartCard>
      </div>
    </div>
  );
}
