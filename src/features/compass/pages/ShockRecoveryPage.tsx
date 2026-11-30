import { useEffect, useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { VIZ_COLORS } from '@/components/modules/Charts';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { SegmentedControl } from '@/components/ui/ToggleGroup';
import { AiCopilotButton } from '../components/AiBoardCopilotDrawer';
import {
  CompassChartCard,
  CompassStatCard,
  MethodologyPopover,
} from '../components/CompassShared';
import {
  useCompassNumbers,
  useCountryIcuData,
  useNordicsRecoveryData,
  useRespiratoryIllnessData,
  useShockRecoveryData,
  useUkVsEuElectiveData,
} from '../hooks/useCompassData';
import { COMPASS_GLOSSARY } from '../schemas/compass.schema';
import { useCopilotStore } from '../store/copilotStore';

interface TooltipEntry {
  name?: string | number | undefined;
  value?: string | number | undefined;
  color?: string | undefined;
  dataKey?: string | number | undefined;
}

function ShockTooltip({
  active,
  payload,
  label,
  unit = '%',
}: {
  active?: boolean | undefined;
  payload?: readonly TooltipEntry[] | undefined;
  label?: string | number | undefined;
  unit?: string | undefined;
}) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="min-w-[164px] rounded-lg border border-border bg-surface px-3 py-2 text-xs shadow-e4">
      {label !== undefined ? (
        <div className="mb-1.5 border-b border-border-subtle pb-1 font-medium text-text">
          {String(label)}
        </div>
      ) : null}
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
                <span>{String(entry.name ?? entry.dataKey ?? '')}</span>
              </span>
              <span className="font-mono font-medium tabular-nums text-text">
                {val.toFixed(1)}
                {unit}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

type PhaseFilter = 'All' | 'Pre-Pandemic' | 'Acute Pandemic' | 'Post-Pandemic';

export function ShockRecoveryPage() {
  const [phaseFilter, setPhaseFilter] = useState<PhaseFilter>('All');
  const [electiveView, setElectiveView] = useState<'uk-eu' | 'nordics'>('uk-eu');
  const [icuScope, setIcuScope] = useState<'top8' | 'all'>('top8');

  const numbersQuery = useCompassNumbers();
  const shockQuery = useShockRecoveryData();
  const countryIcuQuery = useCountryIcuData();
  const ukEuElectiveQuery = useUkVsEuElectiveData();
  const nordicsQuery = useNordicsRecoveryData();
  const respiratoryQuery = useRespiratoryIllnessData();

  const filteredShock = useMemo(() => {
    const raw = shockQuery.data?.series ?? [];
    if (phaseFilter === 'All') return raw;
    return raw.filter((pt) => pt.pandemic_phase === phaseFilter);
  }, [phaseFilter, shockQuery.data]);

  const filteredRespiratory = useMemo(() => {
    const raw = respiratoryQuery.data?.series ?? [];
    if (phaseFilter === 'All') return raw;
    return raw.filter((pt) => pt.pandemic_phase === phaseFilter);
  }, [phaseFilter, respiratoryQuery.data]);

  const nordicsPivoted = useMemo(() => {
    const rows = nordicsQuery.data?.series ?? [];
    const byQuarter = new Map<string, Record<string, string | number>>();
    for (const item of rows) {
      const existing = byQuarter.get(item.year_quarter) ?? { year_quarter: item.year_quarter };
      existing[item.country_name] = Number(item.elective_wait_weeks.toFixed(1));
      byQuarter.set(item.year_quarter, existing);
    }
    return Array.from(byQuarter.values());
  }, [nordicsQuery.data]);

  const icuComparisonRows = useMemo(() => {
    const rows = countryIcuQuery.data?.rows ?? [];
    return icuScope === 'top8' ? rows.slice(0, 8) : rows;
  }, [countryIcuQuery.data, icuScope]);

  const n = numbersQuery.data;
  const setActiveContext = useCopilotStore((s) => s.setActiveContext);

  useEffect(() => {
    const icuPeak = n?.['02_shock_recovery'].uk_icu_peak_val ?? 91.6;
    const icuPeakQ = n?.['02_shock_recovery'].uk_icu_peak_quarter ?? '2021 Q1';
    const edTrough = n?.['02_shock_recovery'].uk_ed_trough_val ?? 67.5;
    const edTroughQ = n?.['02_shock_recovery'].uk_ed_trough_quarter ?? '2022 Q3';
    const respVal = n?.['02_respiratory'].returned_val ?? 10.48;
    const respBase = n?.['02_respiratory'].baseline_pct ?? 10.49;
    const respQ = n?.['02_respiratory'].returned_quarter ?? '2023 Q1';

    setActiveContext({
      screenId: 'shock-recovery',
      screenTitle: 'Shock & Recovery',
      boardQuestion: 'Board Question 1: Where is capacity strain still the worst?',
      activeFilters: {
        phase: phaseFilter,
        electiveView,
        icuScope,
      },
      kpis: [
        {
          label: 'UK ICU Occupancy Peak',
          value: `${icuPeak.toFixed(1)}%`,
          sublabel: icuPeakQ,
          source: 'numbers.json (02_shock_recovery)',
        },
        {
          label: 'ED 4-Hour Performance Trough',
          value: `${edTrough.toFixed(1)}%`,
          sublabel: edTroughQ,
          source: 'numbers.json (02_shock_recovery)',
        },
        {
          label: 'UK vs EU Elective Wait (2024)',
          value: '15.4 wks vs 11.5 wks EU',
          sublabel: 'EU peaked at 19.4 wks',
          source: 'uk-vs-eu-elective.json',
        },
        {
          label: 'Respiratory Illness Return',
          value: `${respVal.toFixed(2)}%`,
          sublabel: `Baseline ${respBase}% (${respQ})`,
          source: 'numbers.json (02_respiratory)',
        },
      ],
      metricsSummary: {
        filtered_quarters: filteredShock.length,
        uk_icu_peak_val: icuPeak,
        uk_icu_peak_quarter: icuPeakQ,
        uk_ed_trough_val: edTrough,
        uk_ed_trough_quarter: edTroughQ,
        respiratory_returned_val: respVal,
        respiratory_baseline_pct: respBase,
        respiratory_returned_quarter: respQ,
        biggest_shock_country: n?.['02_shock_recovery'].biggest_shock_country ?? 'Egypt',
        biggest_shock_change: n?.['02_shock_recovery'].biggest_shock_change ?? 20.1,
      },
      sampleRows: filteredShock.slice(0, 6).map((r) => ({
        year_quarter: r.year_quarter,
        pandemic_phase: r.pandemic_phase,
        icu_occupancy_pct: Number(r.icu_occupancy_pct.toFixed(1)),
        ed_4hr_pct: Number(r.ed_4hr_pct.toFixed(1)),
      })),
    });
  }, [electiveView, filteredShock, icuScope, n, phaseFilter, setActiveContext]);

  return (
    <div className="space-y-6">
      {/* Compact Header: Title, Methodology & Short Description on Left; Filters on Right */}
      <header className="flex flex-col gap-4 border-b border-border pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1
              tabIndex={-1}
              data-page-heading="true"
              className="text-xl font-bold tracking-tight text-text focus:outline-none sm:text-2xl"
            >
              Shock & Recovery
            </h1>
            <MethodologyPopover />
            <AiCopilotButton />
          </div>
          <p className="max-w-2xl text-xs text-text-2 sm:text-sm">
            Board Question 1: Where is capacity strain still the worst? Acute care (ICU &amp; ED) and elective queues remain structurally strained even after respiratory illness normalized.
          </p>
        </div>

        {/* Compact Right-Aligned Page Filters */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <span className="text-xs font-medium text-text-2">Pandemic phase:</span>
          <SegmentedControl
            ariaLabel="Filter by pandemic phase"
            size="sm"
            value={phaseFilter}
            onValueChange={setPhaseFilter}
            options={[
              { value: 'All', label: 'All (2018–2024)' },
              { value: 'Pre-Pandemic', label: 'Pre-Pandemic' },
              { value: 'Acute Pandemic', label: 'Acute (20 Q2–21 Q3)' },
              { value: 'Post-Pandemic', label: 'Post-Pandemic' },
            ]}
          />
          <Badge tone="neutral" className="font-mono text-caption">
            Showing {filteredShock.length} quarters
          </Badge>
        </div>
      </header>

      {/* Compact Board Diagnosis */}
      <Alert
        tone="warning"
        className="py-2.5 px-3.5"
        title="Board Diagnosis: Structural failure to recover, not a passing viral wave"
        description="UK ICU occupancy peaked at 91.6% (2021 Q1), ED 4-hour performance fell furthest after the acute phase to 67.5% (2022 Q3), and UK elective waits stalled at 15.4 weeks while the EU average recovered from 19.4 down to 11.5 weeks."
      />

      {/* 4 Equal-Height Stat Cards (4 cols on desktop, 2 on tablet, 1 on mobile) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <CompassStatCard
          label="UK ICU Occupancy Peak"
          value={n ? `${n['02_shock_recovery'].uk_icu_peak_val.toFixed(1)}%` : '91.6%'}
          sublabel={`Peak reached in ${n?.['02_shock_recovery'].uk_icu_peak_quarter ?? '2021 Q1'}`}
          tone="danger"
          glossary={COMPASS_GLOSSARY.icuOccupancy}
          loading={numbersQuery.isLoading}
        />
        <CompassStatCard
          label="ED 4-Hour Performance Trough"
          value={n ? `${n['02_shock_recovery'].uk_ed_trough_val.toFixed(1)}%` : '67.5%'}
          sublabel={`Lowest post-acute point in ${n?.['02_shock_recovery'].uk_ed_trough_quarter ?? '2022 Q3'}`}
          tone="danger"
          glossary={COMPASS_GLOSSARY.ed4Hour}
          loading={numbersQuery.isLoading}
        />
        <CompassStatCard
          label="UK vs EU Elective Wait (2024)"
          value="15.4 wks"
          comparison="vs 11.5 wks EU"
          sublabel="UK rose 7.8→15.4w; EU peaked 19.4→11.5w"
          tone="warning"
          glossary={COMPASS_GLOSSARY.electiveWait}
          loading={ukEuElectiveQuery.isLoading}
        />
        <CompassStatCard
          label="Respiratory Illness Return"
          value={n ? `${n['02_respiratory'].returned_val.toFixed(2)}%` : '10.48%'}
          sublabel={`Baseline ${n?.['02_respiratory'].baseline_pct ?? 10.49}% · Normalized by ${n?.['02_respiratory'].returned_quarter ?? '2023 Q1'}`}
          tone="success"
          glossary={COMPASS_GLOSSARY.acutePhase}
          loading={numbersQuery.isLoading}
        />
      </div>

      {/* Row 1: Main Acute Capacity Trajectory (8 cols) + UK Respiratory Illness (4 cols) */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <CompassChartCard
          title="UK Acute Trajectory: ICU Peak & ED Trough"
          subtitle="Quarterly ICU occupancy (%) vs ED 4-hour performance (%) across Pre, Acute, and Post-Pandemic phases."
          glossary={COMPASS_GLOSSARY.ed4Hour}
          height={310}
          loading={shockQuery.isLoading}
          error={shockQuery.error ? 'Could not load shock-recovery-GBR.json' : undefined}
          onRetry={() => {
            void shockQuery.refetch();
          }}
          csvFilename="uk-shock-recovery.csv"
          tableColumns={[
            { key: 'year_quarter', label: 'Quarter' },
            { key: 'pandemic_phase', label: 'Phase' },
            { key: 'icu_occupancy_pct', label: 'ICU Occupancy %' },
            { key: 'ed_4hr_pct', label: 'ED 4-Hour %' },
          ]}
          tableRows={filteredShock.map((r) => ({
            year_quarter: r.year_quarter,
            pandemic_phase: r.pandemic_phase,
            icu_occupancy_pct: Number(r.icu_occupancy_pct.toFixed(1)),
            ed_4hr_pct: Number(r.ed_4hr_pct.toFixed(1)),
          }))}
          className="xl:col-span-8"
        >
          <ResponsiveContainer width="100%" height={310}>
            <LineChart data={filteredShock} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
              {phaseFilter === 'All' ? (
                <ReferenceArea
                  x1="2020 Q2"
                  x2="2021 Q3"
                  fill="var(--danger-subtle)"
                  fillOpacity={0.45}
                />
              ) : null}
              <XAxis
                dataKey="year_quarter"
                tick={{ fill: 'var(--text-3)', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                domain={[60, 96]}
                tick={{ fill: 'var(--text-3)', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v: number) => `${v}%`}
                width={42}
              />
              <RechartsTooltip content={<ShockTooltip unit="%" />} />
              <Legend
                verticalAlign="top"
                align="right"
                iconType="circle"
                wrapperStyle={{ fontSize: 12, paddingBottom: 8 }}
              />
              <ReferenceLine
                y={91.6}
                stroke="var(--danger-solid)"
                strokeDasharray="3 3"
              />
              <Line
                type="monotone"
                dataKey="icu_occupancy_pct"
                name="ICU Occupancy (%)"
                stroke="var(--viz-4)"
                strokeWidth={2.25}
                dot={{ r: 2.5 }}
                activeDot={{ r: 5 }}
              />
              <Line
                type="monotone"
                dataKey="ed_4hr_pct"
                name="ED 4-Hour Performance (%)"
                stroke="var(--viz-1)"
                strokeWidth={2.25}
                dot={{ r: 2.5 }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CompassChartCard>

        <CompassChartCard
          title="UK Respiratory Illness vs Baseline"
          subtitle="Spiked to 12.6% in 2021 Q1, then returned cleanly to 10.49% baseline in 2023 Q1."
          glossary={COMPASS_GLOSSARY.acutePhase}
          height={310}
          loading={respiratoryQuery.isLoading}
          error={respiratoryQuery.error ? 'Could not load respiratory-illness.json' : undefined}
          onRetry={() => {
            void respiratoryQuery.refetch();
          }}
          csvFilename="uk-respiratory-illness.csv"
          tableColumns={[
            { key: 'year_quarter', label: 'Quarter' },
            { key: 'pandemic_phase', label: 'Phase' },
            { key: 'respiratory_illness_pct', label: 'Respiratory %' },
          ]}
          tableRows={filteredRespiratory.map((r) => ({
            year_quarter: r.year_quarter,
            pandemic_phase: r.pandemic_phase,
            respiratory_illness_pct: Number(r.respiratory_illness_pct.toFixed(2)),
          }))}
          className="xl:col-span-4"
        >
          <ResponsiveContainer width="100%" height={310}>
            <AreaChart data={filteredRespiratory} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
              <XAxis
                dataKey="year_quarter"
                tick={{ fill: 'var(--text-3)', fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                domain={[9.5, 13.5]}
                tick={{ fill: 'var(--text-3)', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v: number) => `${v}%`}
                width={40}
              />
              <RechartsTooltip content={<ShockTooltip unit="%" />} />
              <Legend
                verticalAlign="top"
                align="right"
                iconType="circle"
                wrapperStyle={{ fontSize: 12, paddingBottom: 8 }}
              />
              <ReferenceLine
                y={respiratoryQuery.data?.baseline ?? 10.49}
                stroke="var(--success-solid)"
                strokeDasharray="4 4"
              />
              <Area
                type="monotone"
                dataKey="respiratory_illness_pct"
                name="Respiratory (%)"
                stroke="var(--viz-3)"
                fill="var(--viz-3)"
                fillOpacity={0.14}
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </CompassChartCard>
      </div>

      {/* Row 2: UK vs EU / Nordics Elective (8 cols) + ICU Occupancy Shock by Country (4 cols) */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <CompassChartCard
          title={
            electiveView === 'uk-eu'
              ? 'Elective Wait Times: UK Structural Flatline vs EU Recovery'
              : 'Peer Recovery Benchmark: Germany & Nordics Elective Waits'
          }
          subtitle={
            electiveView === 'uk-eu'
              ? 'EU average peaked to 19.4 weeks and recovered to 11.5 weeks; UK rose from 7.8 to 15.4 weeks.'
              : 'Quarterly elective wait decline across European peers from 2021 Q4 onward.'
          }
          glossary={COMPASS_GLOSSARY.electiveWait}
          height={300}
          loading={electiveView === 'uk-eu' ? ukEuElectiveQuery.isLoading : nordicsQuery.isLoading}
          error={
            electiveView === 'uk-eu'
              ? (ukEuElectiveQuery.error ? 'Could not load uk-vs-eu-elective.json' : undefined)
              : (nordicsQuery.error ? 'Could not load nordics-recovery.json' : undefined)
          }
          onRetry={() => {
            if (electiveView === 'uk-eu') {
              void ukEuElectiveQuery.refetch();
            } else {
              void nordicsQuery.refetch();
            }
          }}
          csvFilename="elective-waits-comparison.csv"
          tableColumns={
            electiveView === 'uk-eu'
              ? [
                  { key: 'year', label: 'Year' },
                  { key: 'uk_waits', label: 'UK (weeks)' },
                  { key: 'eu_avg_waits', label: 'EU Avg (weeks)' },
                ]
              : [
                  { key: 'year_quarter', label: 'Quarter' },
                  { key: 'Germany', label: 'Germany' },
                  { key: 'Sweden', label: 'Sweden' },
                  { key: 'Norway', label: 'Norway' },
                  { key: 'Denmark', label: 'Denmark' },
                  { key: 'Finland', label: 'Finland' },
                ]
          }
          tableRows={
            electiveView === 'uk-eu'
              ? (ukEuElectiveQuery.data?.rows ?? []).map((r) => ({
                  year: r.year,
                  uk_waits: Number(r.uk_waits.toFixed(1)),
                  eu_avg_waits: Number(r.eu_avg_waits.toFixed(1)),
                }))
              : nordicsPivoted
          }
          headerExtra={
            <SegmentedControl
              ariaLabel="Elective benchmark dataset"
              size="sm"
              value={electiveView}
              onValueChange={setElectiveView}
              options={[
                { value: 'uk-eu', label: 'UK vs EU' },
                { value: 'nordics', label: 'Nordics & DE' },
              ]}
            />
          }
          className="xl:col-span-8"
        >
          <ResponsiveContainer width="100%" height={300}>
            {electiveView === 'uk-eu' ? (
              <LineChart
                data={ukEuElectiveQuery.data?.rows ?? []}
                margin={{ top: 10, right: 16, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                <XAxis dataKey="year" tick={{ fill: 'var(--text-3)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis
                  domain={[6, 22]}
                  tick={{ fill: 'var(--text-3)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) => `${v}w`}
                  width={36}
                />
                <RechartsTooltip content={<ShockTooltip unit=" wks" />} />
                <Legend
                  verticalAlign="top"
                  align="right"
                  iconType="circle"
                  wrapperStyle={{ fontSize: 12, paddingBottom: 8 }}
                />
                <Line
                  type="monotone"
                  dataKey="uk_waits"
                  name="United Kingdom"
                  stroke="var(--viz-4)"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="eu_avg_waits"
                  name="EU Average"
                  stroke="var(--viz-2)"
                  strokeWidth={2.25}
                  dot={{ r: 3 }}
                />
              </LineChart>
            ) : (
              <LineChart data={nordicsPivoted} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                <XAxis dataKey="year_quarter" tick={{ fill: 'var(--text-3)', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fill: 'var(--text-3)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) => `${v}w`}
                  width={36}
                />
                <RechartsTooltip content={<ShockTooltip unit=" wks" />} />
                <Legend
                  verticalAlign="top"
                  align="right"
                  iconType="circle"
                  wrapperStyle={{ fontSize: 12, paddingBottom: 8 }}
                />
                <Line type="monotone" dataKey="Germany" stroke="var(--viz-1)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="Denmark" stroke="var(--viz-2)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="Sweden" stroke="var(--viz-3)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="Norway" stroke="var(--viz-5)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="Finland" stroke="var(--viz-6)" strokeWidth={2} dot={false} />
              </LineChart>
            )}
          </ResponsiveContainer>
        </CompassChartCard>

        <CompassChartCard
          title="Acute ICU Shock by Country (+pp)"
          subtitle="Biggest acute ICU jump led by Egypt (+20.1pp); highlights structural bed saturation across peers."
          glossary={COMPASS_GLOSSARY.icuOccupancy}
          height={300}
          loading={countryIcuQuery.isLoading}
          error={countryIcuQuery.error ? 'Could not load country-icu-shock.json' : undefined}
          onRetry={() => {
            void countryIcuQuery.refetch();
          }}
          csvFilename="country-icu-shock.csv"
          tableColumns={[
            { key: 'country_name', label: 'Country' },
            { key: 'pre_val', label: 'Pre-Pandemic %' },
            { key: 'acute_val', label: 'Acute Peak %' },
            { key: 'change', label: 'Shift (pp)' },
          ]}
          tableRows={icuComparisonRows.map((r) => ({
            country_name: r.country_name,
            pre_val: r.pre_val,
            acute_val: r.acute_val,
            change: r.change,
          }))}
          headerExtra={
            <SegmentedControl
              ariaLabel="ICU comparison scope"
              size="sm"
              value={icuScope}
              onValueChange={setIcuScope}
              options={[
                { value: 'top8', label: 'Top 8' },
                { value: 'all', label: 'All' },
              ]}
            />
          }
          className="xl:col-span-4"
        >
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={icuComparisonRows}
              layout="vertical"
              margin={{ top: 4, right: 16, left: 16, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" horizontal={false} />
              <XAxis
                type="number"
                tick={{ fill: 'var(--text-3)', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v: number) => `+${v}`}
              />
              <YAxis
                type="category"
                dataKey="country_name"
                width={96}
                tick={{ fill: 'var(--text-2)', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <RechartsTooltip content={<ShockTooltip unit=" pp" />} />
              <Bar dataKey="change" name="ICU Shift" fill="var(--viz-1)" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CompassChartCard>
      </div>
    </div>
  );
}
