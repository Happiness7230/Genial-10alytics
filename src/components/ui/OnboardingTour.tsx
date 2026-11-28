import { Sparkles } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';

export interface WhatsNewEntry {
  id: string;
  date: string;
  tag: string;
  title: string;
  description: string;
}

export interface WhatsNewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  entries: readonly WhatsNewEntry[];
  version?: string | undefined;
}

export function WhatsNewModal({
  open,
  onOpenChange,
  entries,
  version = 'v1.0',
}: WhatsNewModalProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      size="md"
      title={
        <span className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-brand-text" aria-hidden="true" />
          <span>What&rsquo;s new in Genial</span>
          <Badge tone="brand">{version}</Badge>
        </span>
      }
      description="Recent improvements and refinements shipped to your workspace."
      footer={
        <Button variant="primary" size="sm" onClick={() => { onOpenChange(false); }}>
          Got it
        </Button>
      }
    >
      <ol className="space-y-4">
        {entries.map((entry) => (
          <li key={entry.id} className="rounded-lg border border-border bg-surface-2/50 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <Badge tone="neutral">{entry.tag}</Badge>
              <span className="font-mono text-caption text-text-3">{entry.date}</span>
            </div>
            <h4 className="mt-2 text-sm font-semibold text-text">{entry.title}</h4>
            <p className="mt-1 text-xs text-text-2">{entry.description}</p>
          </li>
        ))}
      </ol>
    </Dialog>
  );
}

export interface TourStep {
  id: string;
  title: string;
  description: ReactNode;
  targetSelector?: string | undefined;
}

export interface OnboardingTourProps {
  steps: readonly TourStep[];
  open: boolean;
  onComplete: () => void;
  onSkip: () => void;
  storageKey?: string | undefined;
}

export function OnboardingTour({
  steps,
  open,
  onComplete,
  onSkip,
  storageKey = 'genial.ui.tour.step',
}: OnboardingTourProps) {
  const [stepIndex, setStepIndex] = useState<number>(() => {
    if (typeof window === 'undefined') return 0;
    const saved = Number.parseInt(window.localStorage.getItem(storageKey) ?? '0', 10);
    return Number.isNaN(saved) ? 0 : Math.min(Math.max(0, saved), Math.max(0, steps.length - 1));
  });
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);

  const currentStep = steps[stepIndex];

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(storageKey, String(stepIndex));
    } catch {
      // ignore storage errors
    }
  }, [stepIndex, storageKey]);

  useEffect(() => {
    if (!open || !currentStep?.targetSelector) {
      setTargetRect(null);
      return;
    }
    const el = document.querySelector(currentStep.targetSelector);
    if (el) {
      setTargetRect(el.getBoundingClientRect());
    } else {
      setTargetRect(null);
    }
  }, [currentStep, open]);

  if (!open || !currentStep) return null;

  const isLast = stepIndex === steps.length - 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Onboarding step ${stepIndex + 1} of ${steps.length}`}
      className="fixed inset-0 z-50"
    >
      <div className="fixed inset-0 bg-[color:var(--backdrop)]" />

      {targetRect ? (
        <div
          aria-hidden="true"
          style={{
            top: targetRect.top - 6,
            left: targetRect.left - 6,
            width: targetRect.width + 12,
            height: targetRect.height + 12,
            boxShadow: '0 0 0 9999px rgba(10, 10, 12, 0.55)',
          }}
          className="pointer-events-none fixed rounded-lg ring-2 ring-brand transition-all duration-base"
        />
      ) : null}

      <div className="fixed bottom-6 start-1/2 z-10 w-[calc(100vw-32px)] max-w-sm -translate-x-1/2 rounded-2xl border border-border bg-surface p-5 shadow-e5">
        <div className="flex items-center justify-between text-caption font-medium text-text-3">
          <span>
            Step {stepIndex + 1} of {steps.length}
          </span>
          <button
            type="button"
            onClick={onSkip}
            className="text-text-3 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]"
          >
            Skip tour
          </button>
        </div>

        <h3 className="mt-2 text-base font-semibold text-text">{currentStep.title}</h3>
        <div className="mt-1 text-sm text-text-2">{currentStep.description}</div>

        <div className="mt-4 flex items-center justify-between gap-2">
          <Button
            variant="ghost"
            size="sm"
            disabled={stepIndex === 0}
            onClick={() => {
              setStepIndex((p) => Math.max(0, p - 1));
            }}
          >
            Back
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              if (isLast) {
                if (typeof window !== 'undefined') {
                  window.localStorage.removeItem(storageKey);
                }
                onComplete();
              } else {
                setStepIndex((p) => p + 1);
              }
            }}
          >
            {isLast ? 'Finish' : 'Next'}
          </Button>
        </div>
      </div>
    </div>
  );
}
