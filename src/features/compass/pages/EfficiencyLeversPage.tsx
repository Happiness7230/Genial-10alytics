import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { VIZ_COLORS } from '@/components/modules/Charts';
import { PageHeader } from '@/components/shared/PageHeader';
import { Alert } from '@/components/ui/Alert';
import { SearchInput } from '@/components/ui/SearchInput';
import { Select } from '@/components/ui/Select';
import { SegmentedControl } from '@/components/ui/ToggleGroup';
import { useI18n } from '@/hooks/useI18n';
import {
  CompassChartCard,
  CompassScreenTabs,
  CompassStatCard,
  MethodologyNote,
} from '../components/CompassShared';
import {
  useCancerTrendsData,
  useCompassNumbers,
  useElectiveTopMoversData,
  useSpendingUkVsEuData,
  useWasteRiskData,
} from '../hooks/useCompassData';
import { COMPASS_GLOSSARY } from '../schemas/compass.schema';

interface TooltipEntry {
  name?: string | number | undefined;
  value?: string | number | undefined;
  color?: string | undefined;
  dataKey?: string | number | undefined;
}

function EfficiencyTooltip({
  active,
  payload,
  label,
  prefix = '',
  suffix = '',
}: {
  active?: boolean | undefined;
  payload?: readonly TooltipEntry[] | undefined;
  label?: string | number | undefined;
  prefix?: string | undefined;
  suffix?: string | undefined;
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
              <span className="font-mono font-medium tabular-nums text-text">
                {prefix}
                {val.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                {suffix}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function EfficiencyLeversPage() {
  const { formatCurrency } = useI18n();
  const [incomeFilter, setIncomeFilter] = useState<string>('all');
  const [topLimit, setTopLimit] = useState<'10' | '15' | 'all'>('10');
  const [countrySearch, setCountrySearch] = useState('');

  const numbersQuery = useCompassNumbers();
  const wasteQuery = useWasteRiskData();
  const spendingQuery = useSpendingUkVsEuData();
  const cancerQuery = useCancerTrendsData();
  const moversQuery = useElectiveTopMoversData();

  const incomeOptions = useMemo(() => {
    const set = new Set<string>();
    for (const r of wasteQuery.data?.ranking ?? []) {
      set.add(r.income_group);
    }
    return [
      { value: 'all', label: 'All income groups' },
      ...Array.from(set).map((g) => ({ value: g, label: g })),
    ];
  }, [wasteQuery.data]);

  const filteredRanking = useMemo(() => {
    const clean = countrySearch.trim().toLowerCase();
    const list = (wasteQuery.data?.ranking ?? []).filter((r) => {
      if (incomeFilter !== 'all' && r.income_group !== incomeFilter) return false;
      if (clean && !r.country_name.toLowerCase().includes(clean)) return false;
      return true;
    });
    if (topLimit === '10') return list.slice(0, 10);
    if (topLimit === '15') return list.slice(0, 15);
    return list;
  }, [countrySearch, incomeFilter, topLimit, wasteQuery.data]);

  const cancerChartData = useMemo(() => {
    const byYear = new Map<number, { year: number; high?: number; low?: number }>();
    for (const s of cancerQuery.data?.series ?? []) {
      const curr = byYear.get(s.year) ?? { year: s.year };
      if (s.income_group === 'High income') {
        curr.high = Number(s.avg_incidence.toFixed(1));
      } else {
        curr.low = Number(s.avg_incidence.toFixed(1));
      }
      byYear.set(s.year, curr);
    }
    return Array.from(byYear.values()).sort((a, b) => a.year - b.year);
  }, [cancerQuery.data]);

  const n = numbersQuery.data;
  const ukSpend = n?.['04_spending'].uk_avg_spend ?? 4758;
  const euSpend = n?.['04_spending'].eu_avg_spend ?? 5544;
  const spendGap = n?.['04_spending'].gap ?? -786;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Efficiency Levers"
        description="Board Question 3: How do we serve more patients without creating massive waste? High-income nations with extended hospital stays lead the Z-scored Waste-Risk Index."
        breadcrumbs={[
          { label: 'Capacity Compass', to: '/compass/shock-recovery' },
          { label: '3. Efficiency Levers' },
        ]}
        tabs={<CompassScreenTabs activeScreen="efficiency" />}
      />

      <MethodologyNote />

      <Alert
        tone="info"
        title="Board Recommendation: Fix hospital discharge processes before buying 50 new beds"
        description="Direct inventory/stock columns do not exist in the dataset, so the composite Waste-Risk Index Z-scores Length of Stay, Readmissions, ICU Occupancy, and Spend. South Korea (7.74 index, 17.8-day stay) tops the risk ranking—9 of the top 10 are high-income systems."
      />

      {/* Interactive Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-3 shadow-e1">
        <div className="flex flex-wrap items-center gap-3">
          <div className="w-52">
            <SearchInput
              size="sm"
              placeholder="Filter country..."
              value={countrySearch}
              onImmediateChange={setCountrySearch}
            />
          </div>
          <div className="w-48">
            <Select
              size="sm"
              aria-label="Filter by income group"
              value={incomeFilter}
              onValueChange={setIncomeFilter}
              options={incomeOptions}
            />
          </div>
        </div>

        <SegmentedControl
          ariaLabel="Number of ranked countries"
          size="sm"
          value={topLimit}
          onValueChange={setTopLimit}
          options={[
            { value: '10', label: 'Top 10' },
            { value: '15', label: 'Top 15' },
            { value: 'all', label: 'All' },
          ]}
        />
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <CompassStatCard
          label="Top Waste-Risk Index"
          value={n ? n['09_waste_risk'].top_index.toFixed(2) : '7.74'}
          sublabel={`${n?.['09_waste_risk'].top_country ?? 'South Korea'} (17.8-day average stay)`}
          tone="danger"
          glossary={COMPASS_GLOSSARY.zScore}
          loading={numbersQuery.isLoading}
        />
        <CompassStatCard
          label="UK vs EU Per-Capita Spend"
          value={`${formatCurrency(ukSpend)} vs ${formatCurrency(euSpend)}`}
          sublabel={`Annual funding gap: ${formatCurrency(spendGap)} / person`}
          tone="warning"
          loading={numbersQuery.isLoading}
        />
        <CompassStatCard
          label="High-Income Waste Share"
          value="9 of Top 10"
          sublabel="Japan (5.80) & Switzerland (4.44) follow S. Korea"
          tone="warning"
          glossary={COMPASS_GLOSSARY.zScore}
          loading={wasteQuery.isLoading}
        />
        <CompassStatCard
          label="Steepest Elective Surge"
          value={
            n
              ? `${n['03_elective'].top_mover_country} +${n['03_elective'].top_mover_change}w`
              : 'France +22.5w'
          }
          sublabel={`${n?.['03_elective'].countries_increased_4_to_8_weeks ?? 11} countries rose 4–8 weeks (2019→2021)`}
          tone="neutral"
          glossary={COMPASS_GLOSSARY.electiveWait}
          loading={numbersQuery.isLoading}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Horizontal Bar Chart: Waste-Risk Index Ranking */}
        <CompassChartCard
          title="Composite Waste-Risk Index Ranking (Z-Score)"
          subtitle="Combines Length of Stay, Readmissions, ICU Occupancy, and Spend. South Korea, Japan, and Switzerland top the ranking."
          glossary={COMPASS_GLOSSARY.zScore}
          height={360}
          loading={wasteQuery.isLoading}
          error={wasteQuery.error ? 'Could not load waste-risk-index.json' : undefined}
          onRetry={() => {
            void wasteQuery.refetch();
          }}
          csvFilename="waste-risk-index.csv"
          tableColumns={[
            { key: 'country_name', label: 'Country' },
            { key: 'income_group', label: 'Income Group' },
            { key: 'waste_risk_index', label: 'Waste-Risk Z-Score' },
          ]}
          tableRows={filteredRanking}
          className="lg:col-span-7"
        >
          <ResponsiveContainer width="100%" height={360}>
            <BarChart
              data={filteredRanking}
              layout="vertical"
              margin={{ top: 4, right: 20, left: 16, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" horizontal={false} />
              <XAxis
                type="number"
                tick={{ fill: 'var(--text-3)', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="country_name"
                width={106}
                tick={{ fill: 'var(--text-2)', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <RechartsTooltip content={<EfficiencyTooltip suffix=" idx" />} />
              <Bar dataKey="waste_risk_index" name="Waste-Risk Index" radius={[0, 4, 4, 0]}>
                {filteredRanking.map((row) => (
                  <Cell
                    key={row.country_name}
                    fill={
                      row.country_name === 'United Kingdom'
                        ? 'var(--viz-2)'
                        : row.waste_risk_index >= 4
                          ? 'var(--viz-4)'
                          : 'var(--viz-1)'
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CompassChartCard>

        {/* Spending UK vs EU Chart */}
        <CompassChartCard
          title="Per-Capita Health Spend: UK vs EU (2018–2024)"
          subtitle="Widening funding gap (-$786/person average) limits capacity expansion without waste elimination."
          height={360}
          loading={spendingQuery.isLoading}
          error={spendingQuery.error ? 'Could not load spending-uk-vs-eu.json' : undefined}
          onRetry={() => {
            void spendingQuery.refetch();
          }}
          csvFilename="spending-uk-vs-eu.csv"
          tableColumns={[
            { key: 'year', label: 'Year' },
            { key: 'uk_spend', label: 'UK Spend ($)' },
            { key: 'eu_spend', label: 'EU Spend ($)' },
          ]}
          tableRows={(spendingQuery.data?.rows ?? []).map((r) => ({
            year: r.year,
            uk_spend: Math.round(r.uk_spend),
            eu_spend: Math.round(r.eu_spend),
          }))}
          className="lg:col-span-5"
        >
          <ResponsiveContainer width="100%" height={360}>
            <LineChart
              data={spendingQuery.data?.rows ?? []}
              margin={{ top: 10, right: 16, left: 6, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
              <XAxis dataKey="year" tick={{ fill: 'var(--text-3)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis
                domain={[4000, 6400]}
                tick={{ fill: 'var(--text-3)', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v: number) => `$${(v / 1000).toFixed(1)}k`}
                width={44}
              />
              <RechartsTooltip content={<EfficiencyTooltip prefix="$" />} />
              <Line
                type="monotone"
                dataKey="eu_spend"
                name="EU Average"
                stroke="var(--viz-2)"
                strokeWidth={2.25}
                dot={{ r: 3 }}
              />
              <Line
                type="monotone"
                dataKey="uk_spend"
                name="United Kingdom"
                stroke="var(--viz-4)"
                strokeWidth={2.5}
                dot={{ r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CompassChartCard>
      </div>

      {/* Supporting Context: Cancer Incidence + Elective Top Movers */}
      <div className="grid gap-6 lg:grid-cols-12">
        <CompassChartCard
          title="Baseline Demand Context: Cancer Incidence per 100k"
          subtitle="Illustrates why Z-scoring accounts for structural baseline differences across income tiers."
          glossary={COMPASS_GLOSSARY.zScore}
          height={250}
          loading={cancerQuery.isLoading}
          csvFilename="cancer-incidence-trends.csv"
          tableColumns={[
            { key: 'year', label: 'Year' },
            { key: 'high', label: 'High Income' },
            { key: 'low', label: 'Low Income' },
          ]}
          tableRows={cancerChartData.map((r) => ({
            year: r.year,
            high: r.high ?? 0,
            low: r.low ?? 0,
          }))}
          className="lg:col-span-6"
        >
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={cancerChartData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
              <XAxis dataKey="year" tick={{ fill: 'var(--text-3)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-3)', fontSize: 11 }} axisLine={false} tickLine={false} width={42} />
              <RechartsTooltip content={<EfficiencyTooltip suffix=" /100k" />} />
              <Line type="monotone" dataKey="high" name="High income" stroke="var(--viz-1)" strokeWidth={2} />
              <Line type="monotone" dataKey="low" name="Low income" stroke="var(--viz-3)" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </CompassChartCard>

        <CompassChartCard
          title="Top Elective Backlog Movers (2019 → 2021)"
          subtitle="Countries experiencing the steepest elective surgical wait growth during the shock."
          glossary={COMPASS_GLOSSARY.electiveWait}
          height={250}
          loading={moversQuery.isLoading}
          csvFilename="elective-top-movers.csv"
          tableColumns={[
            { key: 'country_name', label: 'Country' },
            { key: 'wait_2019', label: '2019 (wks)' },
            { key: 'wait_2021', label: '2021 (wks)' },
            { key: 'change', label: '+Weeks' },
          ]}
          tableRows={(moversQuery.data?.rows ?? []).slice(0, 8)}
          className="lg:col-span-6"
        >
          <ResponsiveContainer width="100%" height={250}>
            <BarChart
              data={(moversQuery.data?.rows ?? []).slice(0, 8)}
              margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
              <XAxis
                dataKey="iso3"
                tick={{ fill: 'var(--text-3)', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: 'var(--text-3)', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v: number) => `+${v}w`}
                width={38}
              />
              <RechartsTooltip content={<EfficiencyTooltip suffix=" wks" />} />
              <Bar dataKey="change" name="Wait Increase" fill="var(--viz-5)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CompassChartCard>
      </div>
    </div>
  );
}
