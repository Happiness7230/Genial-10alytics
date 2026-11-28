import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import type { FieldPath, FieldValues, UseFormReturn } from 'react-hook-form';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Stepper, type StepItem } from '@/components/ui/Stepper';
import { applyServerErrors } from '@/hooks/useZodForm';
import { cn } from '@/lib/cn';

export interface FormWizardStep<TFieldValues extends FieldValues> extends StepItem {
  fields: readonly FieldPath<TFieldValues>[];
  render: (form: UseFormReturn<TFieldValues>) => ReactNode;
}

export interface FormWizardProps<TFieldValues extends FieldValues> {
  form: UseFormReturn<TFieldValues>;
  steps: readonly FormWizardStep<TFieldValues>[];
  onComplete: (values: TFieldValues) => void | Promise<void>;
  onCancel?: (() => void) | undefined;
  submitLabel?: string | undefined;
  renderReview?: ((values: TFieldValues) => ReactNode) | undefined;
  className?: string | undefined;
}

export function FormWizard<TFieldValues extends FieldValues>({
  form,
  steps,
  onComplete,
  onCancel,
  submitLabel = 'Complete setup',
  renderReview,
  className,
}: FormWizardProps<TFieldValues>) {
  const [stepIndex, setStepIndex] = useState(0);
  const [serverError, setServerError] = useState<string | null>(null);
  const { isSubmitting } = form.formState;

  const hasReview = Boolean(renderReview);
  const allSteps: readonly StepItem[] = hasReview
    ? [...steps, { id: '__review__', title: 'Review', description: 'Verify before submitting' }]
    : steps;

  const isReviewStep = hasReview && stepIndex === steps.length;
  const isLastStep = stepIndex === allSteps.length - 1;
  const activeStep = steps[stepIndex];

  const handleNext = async () => {
    setServerError(null);
    if (!activeStep) return;
    const valid = await form.trigger(activeStep.fields, { shouldFocus: true });
    if (!valid) return;
    setStepIndex((prev) => Math.min(allSteps.length - 1, prev + 1));
  };

  const handleBack = () => {
    setServerError(null);
    setStepIndex((prev) => Math.max(0, prev - 1));
  };

  const handleFinalSubmit = form.handleSubmit(async (values) => {
    setServerError(null);
    try {
      await onComplete(values);
    } catch (error) {
      const msg = applyServerErrors(form, error);
      setServerError(msg);
    }
  });

  return (
    <div
      className={cn(
        'rounded-xl border border-border bg-surface p-6 shadow-e1',
        className,
      )}
    >
      <Stepper
        steps={allSteps}
        currentStep={stepIndex}
        onStepClick={(idx) => {
          if (!isSubmitting && idx < stepIndex) {
            setStepIndex(idx);
          }
        }}
      />

      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (isLastStep) {
            void handleFinalSubmit(event);
          } else {
            void handleNext();
          }
        }}
        className="mt-6 space-y-6"
      >
        {serverError ? (
          <Alert tone="danger" title="Submission failed" description={serverError} />
        ) : null}

        <div className="min-h-[160px]">
          {isReviewStep && renderReview ? (
            <div className="space-y-4">
              <div className="border-b border-border-subtle pb-3">
                <h2 className="text-base font-semibold text-text">Review details</h2>
                <p className="text-xs text-text-3">
                  Confirm everything looks right before completing submission.
                </p>
              </div>
              {renderReview(form.getValues())}
            </div>
          ) : activeStep ? (
            <div className="space-y-4">
              <div className="border-b border-border-subtle pb-3">
                <h2 className="text-base font-semibold text-text">{activeStep.title}</h2>
                {activeStep.description ? (
                  <p className="text-xs text-text-3">{activeStep.description}</p>
                ) : null}
              </div>
              {activeStep.render(form)}
            </div>
          ) : null}
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-4">
          <div className="flex items-center gap-2">
            {onCancel ? (
              <Button type="button" variant="ghost" disabled={isSubmitting} onClick={onCancel}>
                Cancel
              </Button>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              disabled={stepIndex === 0 || isSubmitting}
              leftIcon={<ArrowLeft className="h-4 w-4 rtl:rotate-180" />}
              onClick={handleBack}
            >
              Back
            </Button>

            {isLastStep ? (
              <Button
                type="submit"
                variant="primary"
                loading={isSubmitting}
                rightIcon={<Check className="h-4 w-4" />}
              >
                {submitLabel}
              </Button>
            ) : (
              <Button
                type="button"
                variant="primary"
                disabled={isSubmitting}
                rightIcon={<ArrowRight className="h-4 w-4 rtl:rotate-180" />}
                onClick={() => {
                  void handleNext();
                }}
              >
                Continue
              </Button>
            )}
          </div>
        </footer>
      </form>
    </div>
  );
}
