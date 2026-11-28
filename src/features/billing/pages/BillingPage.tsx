import { Check, CreditCard, Download, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Progress } from '@/components/ui/Progress';
import { SegmentedControl } from '@/components/ui/ToggleGroup';
import { useI18n } from '@/hooks/useI18n';
import { cn } from '@/lib/cn';
import { notify } from '@/lib/toast';

interface PlanTier {
  id: 'starter' | 'pro' | 'enterprise';
  name: string;
  tagline: string;
  monthlyUsd: number;
  annualUsd: number;
  features: readonly string[];
  featured?: boolean;
}

const PLANS: readonly PlanTier[] = [
  {
    id: 'starter',
    name: 'Starter',
    tagline: 'For small teams validating early workflows.',
    monthlyUsd: 0,
    annualUsd: 0,
    features: ['Up to 5 seats', '10k API requests / mo', '7-day audit retention'],
  },
  {
    id: 'pro',
    name: 'Pro',
    tagline: 'Production security, RBAC, and high-throughput queues.',
    monthlyUsd: 49,
    annualUsd: 39,
    featured: true,
    features: ['Unlimited seats', '2M API requests / mo', '90-day audit retention', 'SSO & SCIM'],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    tagline: 'Dedicated regions, custom SLAs, and compliance exports.',
    monthlyUsd: 199,
    annualUsd: 169,
    features: ['Custom contracts', 'Unlimited requests', '7-year audit archive', 'Dedicated TAM'],
  },
] as const;

const INVOICES = [
  { id: 'INV-2026-11', date: '2026-11-01', amountUsd: 195, status: 'paid' as const },
  { id: 'INV-2026-10', date: '2026-10-01', amountUsd: 195, status: 'paid' as const },
  { id: 'INV-2026-09', date: '2026-09-01', amountUsd: 156, status: 'paid' as const },
] as const;

export function BillingPage() {
  const { formatCurrency, formatDate } = useI18n();
  const [interval, setInterval] = useState<'monthly' | 'annual'>('annual');
  const [currentPlan, setCurrentPlan] = useState<PlanTier['id']>('pro');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Billing & Plans"
        description="Manage subscription tiers, seat quotas, and downloadable receipts."
        tabs={
          <SegmentedControl
            ariaLabel="Billing interval"
            value={interval}
            onValueChange={setInterval}
            options={[
              { value: 'monthly', label: 'Monthly' },
              { value: 'annual', label: 'Annual (Save 20%)' },
            ]}
          />
        }
      />

      <Alert
        tone="info"
        title="Server-verified pricing"
        description="Final subscription pricing, taxes, and entitlements are computed and enforced server-side during checkout."
      />

      <div className="grid gap-4 lg:grid-cols-3">
        {PLANS.map((plan) => {
          const isCurrent = currentPlan === plan.id;
          const unitPrice = interval === 'annual' ? plan.annualUsd : plan.monthlyUsd;
          return (
            <Card
              key={plan.id}
              className={cn(
                'flex flex-col justify-between gap-5',
                plan.featured && 'border-brand/50 ring-1 ring-brand/20',
              )}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-semibold text-text">{plan.name}</h2>
                  {isCurrent ? (
                    <Badge tone="brand">Current plan</Badge>
                  ) : plan.featured ? (
                    <Badge tone="success">
                      <Sparkles className="me-1 h-3 w-3" aria-hidden="true" />
                      Recommended
                    </Badge>
                  ) : null}
                </div>

                <p className="text-xs text-text-2">{plan.tagline}</p>

                <div className="flex items-baseline gap-1 pt-1">
                  <span className="font-mono text-3xl font-semibold tabular-nums text-text">
                    {formatCurrency(unitPrice, 'USD')}
                  </span>
                  <span className="text-xs text-text-3">/ seat / mo</span>
                </div>

                <ul className="space-y-2 border-t border-border-subtle pt-3 text-xs text-text-2">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 shrink-0 text-success-text" aria-hidden="true" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Button
                type="button"
                variant={isCurrent ? 'secondary' : 'primary'}
                disabled={isCurrent}
                fullWidth
                onClick={() => {
                  setCurrentPlan(plan.id);
                  notify.success(`Plan change requested: ${plan.name}`);
                }}
              >
                {isCurrent ? 'Active tier' : `Switch to ${plan.name}`}
              </Button>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="space-y-4 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-text">Current cycle usage</h2>
            <span className="inline-flex items-center gap-1.5 text-xs text-text-3">
              <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
              Visa •••• 4242
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <div className="mb-1 flex justify-between">
                <span className="text-text-2">API Requests</span>
                <span className="font-mono tabular-nums text-text">1.42M / 2.00M</span>
              </div>
              <Progress value={71} size="sm" />
            </div>
            <div>
              <div className="mb-1 flex justify-between">
                <span className="text-text-2">File Storage</span>
                <span className="font-mono tabular-nums text-text">18.4 GB / 50 GB</span>
              </div>
              <Progress value={37} size="sm" />
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-7">
          <h2 className="mb-3 text-sm font-semibold text-text">Invoice history</h2>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-start text-xs">
              <thead>
                <tr className="border-b border-border text-text-3">
                  <th className="py-2 font-medium">Invoice</th>
                  <th className="py-2 font-medium">Date</th>
                  <th className="py-2 font-medium">Amount</th>
                  <th className="py-2 font-medium">Status</th>
                  <th className="py-2 text-end font-medium">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {INVOICES.map((inv) => (
                  <tr key={inv.id}>
                    <td className="py-2.5 font-mono font-medium text-text">{inv.id}</td>
                    <td className="py-2.5 text-text-2">{formatDate(inv.date)}</td>
                    <td className="py-2.5 font-mono tabular-nums text-text">
                      {formatCurrency(inv.amountUsd, 'USD')}
                    </td>
                    <td className="py-2.5">
                      <Badge tone="success" size="sm">
                        {inv.status}
                      </Badge>
                    </td>
                    <td className="py-2.5 text-end">
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        leftIcon={<Download className="h-3.5 w-3.5" />}
                        onClick={() => {
                          notify.success(`Downloaded receipt ${inv.id}`);
                        }}
                      >
                        PDF
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
