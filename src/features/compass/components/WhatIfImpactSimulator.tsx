import { BedDouble, DollarSign, Leaf, RotateCcw, Sliders } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Slider } from '@/components/ui/Slider';
import { useI18n } from '@/hooks/useI18n';
import { calculateImpactSimulation } from '../utils/impactSimulator';

export function WhatIfImpactSimulator({
  losReductionPct,
  vacancyReductionPct,
  onLosChange,
  onVacancyChange,
  onReset,
}: {
  losReductionPct: number;
  vacancyReductionPct: number;
  onLosChange: (value: number) => void;
  onVacancyChange: (value: number) => void;
  onReset: () => void;
}) {
  const { formatCurrency } = useI18n();
  const sim = calculateImpactSimulation(losReductionPct, vacancyReductionPct);

  return (
    <Card
      padding="md"
      className="rounded-xl border border-brand-border/60 bg-surface shadow-xs space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border-subtle pb-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-brand-subtle text-brand-text">
              <Sliders className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <h2 className="text-sm font-semibold tracking-tight text-text">
              What-If Impact Simulator: Operational &amp; Sustainability Gains
            </h2>
            <Badge tone="brand" size="sm">
              Modeled Estimates
            </Badge>
          </div>
          <p className="text-xs text-text-2">
            Simulate discharge process &amp; retention improvements across a reference 1,000-bed network (84% baseline occupancy) before committing capital to new beds.
          </p>
        </div>

        <Button
          type="button"
          size="sm"
          variant="ghost"
          leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
          onClick={onReset}
        >
          Reset levers
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
        {/* Two Interactive Sliders */}
        <div className="space-y-4 lg:col-span-5">
          <Slider
            id="sim-los-reduction"
            label="Target Length-of-Stay Reduction (%)"
            helperText="Modeled via standardized discharge pathways & community step-down."
            min={0}
            max={25}
            step={1}
            value={[losReductionPct]}
            onValueChange={(vals) => {
              onLosChange(vals[0] ?? 0);
            }}
            formatValue={(v) => `-${v}%`}
            marks={[
              { value: 0, label: '0%' },
              { value: 10, label: '10%' },
              { value: 25, label: '25%' },
            ]}
          />

          <Slider
            id="sim-vacancy-reduction"
            label="Vacancy Reduction (%)"
            helperText="Reduces agency locum spend & unlocks discharge coordination capacity."
            min={0}
            max={30}
            step={1}
            value={[vacancyReductionPct]}
            onValueChange={(vals) => {
              onVacancyChange(vals[0] ?? 0);
            }}
            formatValue={(v) => `-${v}%`}
            marks={[
              { value: 0, label: '0%' },
              { value: 15, label: '15%' },
              { value: 30, label: '30%' },
            ]}
          />
        </div>

        {/* Live Modeled Outputs */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:col-span-7">
          <div className="flex flex-col justify-between rounded-xl border border-border bg-surface-2/60 p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-text-2">Virtual Bed-Days Freed</span>
              <BedDouble className="h-4 w-4 text-brand shrink-0" aria-hidden="true" />
            </div>
            <div>
              <div className="font-mono text-2xl font-bold tabular-nums text-text">
                {sim.bedDaysFreed.toLocaleString()}
              </div>
              <p className="mt-0.5 text-[11px] text-text-3">
                ≈ {sim.virtualBedsEquivalent} virtual beds / yr (modeled)
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-border bg-surface-2/60 p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-text-2">Procurement Spend Saved</span>
              <DollarSign className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
            </div>
            <div>
              <div className="font-mono text-2xl font-bold tabular-nums text-text">
                {formatCurrency(Math.round(sim.procurementSavedUsd))}
              </div>
              <p className="mt-0.5 text-[11px] text-text-3">
                Consumables + agency avoided (modeled)
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-border bg-surface-2/60 p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-text-2">Clinical Waste / CO₂ Avoided</span>
              <Leaf className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
            </div>
            <div>
              <div className="font-mono text-2xl font-bold tabular-nums text-text">
                {sim.co2AvoidedTonnes.toFixed(0)} t CO₂e
              </div>
              <p className="mt-0.5 text-[11px] text-text-3">
                {sim.clinicalWasteAvoidedTonnes.toFixed(1)} t clinical waste avoided (modeled)
              </p>
            </div>
          </div>
        </div>
      </div>

      <p className="text-[11px] text-text-3 border-t border-border-subtle pt-2.5">
        <strong className="font-medium text-text-2">Modeled estimate assumptions:</strong> Scaled to a 1,000-bed network at 84% occupancy (306,600 occupied bed-days/yr), $485 variable consumable/bed-day cost, $185k annual agency premium avoided per 1% vacancy cut, 22 kg CO₂e and 1.8 kg clinical waste per inpatient bed-day.
      </p>
    </Card>
  );
}
