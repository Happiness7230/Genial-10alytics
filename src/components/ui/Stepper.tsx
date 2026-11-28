import { Check } from 'lucide-react';
import { Fragment } from 'react';
import { Progress } from '@/components/ui/Progress';
import { cn } from '@/lib/cn';

export interface StepItem {
  id: string;
  title: string;
  description?: string | undefined;
}

export interface StepperProps {
  steps: readonly StepItem[];
  currentStep: number;
  onStepClick?: ((index: number) => void) | undefined;
  className?: string | undefined;
}

export function Stepper({
  steps,
  currentStep,
  onStepClick,
  className,
}: StepperProps) {
  if (steps.length === 0) return null;
  const activeStep = steps[currentStep];
  const progressPct = Math.round(((currentStep + 1) / steps.length) * 100);

  return (
    <div className={className}>
      {/* Mobile compact progress */}
      <div className="space-y-2 md:hidden">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-text">{activeStep?.title}</span>
          <span className="font-mono tabular-nums text-text-3">
            Step {currentStep + 1} of {steps.length}
          </span>
        </div>
        <Progress value={progressPct} size="sm" />
      </div>

      {/* Desktop horizontal stepper */}
      <ol className="hidden items-center gap-2 md:flex" aria-label="Progress steps">
        {steps.map((step, index) => {
          const completed = index < currentStep;
          const active = index === currentStep;
          const clickable = Boolean(onStepClick) && completed;

          return (
            <Fragment key={step.id}>
              <li className="flex shrink-0 items-center gap-2.5">
                <button
                  type="button"
                  disabled={!clickable}
                  aria-current={active ? 'step' : undefined}
                  onClick={() => {
                    if (clickable) onStepClick?.(index);
                  }}
                  className={cn(
                    'flex items-center gap-2 rounded-md text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]',
                    clickable ? 'cursor-pointer' : 'cursor-default',
                  )}
                >
                  <span
                    className={cn(
                      'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-mono text-xs font-medium tabular-nums transition-colors duration-base',
                      completed && 'border-brand bg-brand text-brand-foreground',
                      active && 'border-brand bg-brand-subtle text-brand-text',
                      !completed && !active && 'border-border bg-surface-2 text-text-3',
                    )}
                  >
                    {completed ? <Check className="h-3.5 w-3.5" strokeWidth={2.25} /> : index + 1}
                  </span>
                  <span>
                    <span
                      className={cn(
                        'block text-xs font-medium',
                        active || completed ? 'text-text' : 'text-text-3',
                      )}
                    >
                      {step.title}
                    </span>
                    {step.description ? (
                      <span className="block text-caption text-text-3">{step.description}</span>
                    ) : null}
                  </span>
                </button>
              </li>

              {index < steps.length - 1 ? (
                <li aria-hidden="true" className="relative h-0.5 flex-1 overflow-hidden rounded-full bg-surface-3">
                  <div
                    className="h-full bg-brand transition-[width] duration-base ease-out"
                    style={{ width: completed ? '100%' : '0%' }}
                  />
                </li>
              ) : null}
            </Fragment>
          );
        })}
      </ol>
    </div>
  );
}
