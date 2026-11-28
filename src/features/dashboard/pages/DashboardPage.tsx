import { Activity, ArrowUpRight, DollarSign, ShieldCheck, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  AreaChartCard,
  BarChartCard,
  DonutChartCard,
  MapView,
} from '@/components/modules';
import { OnboardingChecklist } from '@/components/shared/OnboardingChecklist';
import { PageHeader } from '@/components/shared/PageHeader';
import { Card } from '@/components/ui/Card';
import { StatCard, StatGrid } from '@/components/ui/StatCard';
import { Timeline, type TimelineItem } from '@/components/ui/Timeline';
import { useI18n } from '@/hooks/useI18n';

const REVENUE_SERIES = [
  { month: 'Jun', mrr: 48200, expansion: 8400 },
  { month: 'Jul', mrr: 52900, expansion: 9600 },
  { month: 'Aug', mrr: 58400, expansion: 11200 },
  { month: 'Sep', mrr: 63100, expansion: 12800 },
  { month: 'Oct', mrr: 69800, expansion: 14100 },
  { month: 'Nov', mrr: 76400, expansion: 16200 },
] as const;

const DEPLOY_VOLUME = [
  { day: 'Mon', succeeded: 42, failed: 1 },
  { day: 'Tue', succeeded: 56, failed: 2 },
  { day: 'Wed', succeeded: 49, failed: 0 },
  { day: 'Thu', succeeded: 63, failed: 1 },
  { day: 'Fri', succeeded: 51, failed: 0 },
] as const;

const RECENT_ACTIVITY: TimelineItem[] = [
  {
    id: 'act-1',
    title: 'API key rotated for production webhooks',
    description: 'Scoped to webhooks:write and events:read with 90-day expiry.',
    timestamp: '2026-11-28T07:15:00Z',
    actor: { name: 'Ada Lovelace', initials: 'AL' },
    tone: 'brand',
  },
  {
    id: 'act-2',
    title: 'EU Central latency dropped below 16ms',
    description: 'Edge routing health check verified across 3 availability zones.',
    timestamp: '2026-11-28T05:40:00Z',
    actor: { name: 'Grace Hopper', initials: 'GH' },
    tone: 'success',
  },
  {
    id: 'act-3',
    title: 'Quarterly SOC2 audit export generated',
    description: '1,482 events packaged with redacted sensitive keys.',
    timestamp: '2026-11-27T19:10:00Z',
    actor: { name: 'Alan Turing', initials: 'AT' },
    tone: 'neutral',
  },
];

export function DashboardPage() {
  const navigate = useNavigate();
  const { t, formatCurrency, formatNumber } = useI18n();

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('dashboard.title')}
        description={t('dashboard.subtitle')}
        primaryAction={{
          label: 'Manage users',
          icon: <ArrowUpRight className="h-3.5 w-3.5" />,
          onClick: () => {
            void navigate('/users');
          },
        }}
        secondaryActions={[
          {
            id: 'audit',
            label: 'Audit log',
            onClick: () => {
              void navigate('/audit-log');
            },
          },
        ]}
      />

      <StatGrid>
        <StatCard
          label="Monthly Recurring Revenue"
          value={76400}
          formatValue={(v) => formatCurrency(Math.round(v), 'USD')}
          delta={{ value: '+14.2%', trend: 'up', positiveIsGood: true }}
          sparkline={[48, 52, 58, 63, 69, 76]}
          icon={<DollarSign className="h-4 w-4" />}
        />
        <StatCard
          label="Active Members"
          value={1284}
          formatValue={(v) => formatNumber(Math.round(v))}
          delta={{ value: '+6.8%', trend: 'up', positiveIsGood: true }}
          sparkline={[1040, 1090, 1150, 1180, 1230, 1284]}
          icon={<Users className="h-4 w-4" />}
        />
        <StatCard
          label="API Success Rate"
          value={99.98}
          formatValue={(v) => `${v.toFixed(2)}%`}
          delta={{ value: '+0.02%', trend: 'up', positiveIsGood: true }}
          sparkline={[99.9, 99.95, 99.94, 99.97, 99.98]}
          icon={<Activity className="h-4 w-4" />}
        />
        <StatCard
          label="Blocked Threats"
          value={19}
          formatValue={(v) => formatNumber(Math.round(v))}
          delta={{ value: '-24%', trend: 'down', positiveIsGood: true }}
          sparkline={[38, 31, 29, 25, 22, 19]}
          icon={<ShieldCheck className="h-4 w-4" />}
        />
      </StatGrid>

      <div className="grid gap-6 lg:grid-cols-12">
        <AreaChartCard
          title="Revenue growth"
          description="Recurring subscription base vs expansion"
          xKey="month"
          data={REVENUE_SERIES}
          series={[
            { key: 'mrr', label: 'Base MRR' },
            { key: 'expansion', label: 'Expansion' },
          ]}
          valueFormatter={(v) => formatCurrency(v, 'USD')}
          className="lg:col-span-8"
        />

        <DonutChartCard
          title="Seats by plan"
          description="Active workspace licenses"
          slices={[
            { name: 'Enterprise', value: 640 },
            { name: 'Pro', value: 490 },
            { name: 'Starter', value: 154 },
          ]}
          className="lg:col-span-4"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <OnboardingChecklist className="lg:col-span-6" />

        <Card className="lg:col-span-6">
          <h2 className="mb-4 text-sm font-semibold text-text">Recent workspace activity</h2>
          <Timeline items={RECENT_ACTIVITY} />
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <BarChartCard
          title="Deployment pipeline throughput"
          xKey="day"
          stacked
          data={DEPLOY_VOLUME}
          series={[
            { key: 'succeeded', label: 'Succeeded' },
            { key: 'failed', label: 'Failed', color: 'var(--danger-solid)' },
          ]}
          className="lg:col-span-5"
        />

        <MapView
          height={252}
          markers={[
            { id: 'iad', label: 'US East (Virginia)', lat: 38.9, lng: -77.0, metric: '11ms', tone: 'success' },
            { id: 'fra', label: 'EU Central (Frankfurt)', lat: 50.1, lng: 8.6, metric: '15ms', tone: 'brand' },
            { id: 'sin', label: 'AP South (Singapore)', lat: 1.3, lng: 103.8, metric: '27ms', tone: 'warning' },
          ]}
          className="lg:col-span-7"
        />
      </div>
    </div>
  );
}
