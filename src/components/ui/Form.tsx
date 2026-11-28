import { AlertCircle, History, Trash2 } from 'lucide-react';
import { createContext, useContext, type ReactNode } from 'react';
import {
  Controller,
  FormProvider,
  type ControllerFieldState,
  type ControllerRenderProps,
  type FieldErrors,
  type FieldValues,
  type Path,
  type UseFormReturn,
} from 'react-hook-form';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Field } from '@/components/ui/Field';
import { useUnsavedChanges } from '@/hooks/useUnsavedChanges';
import { applyServerErrors } from '@/hooks/useZodForm';
import { cn } from '@/lib/cn';

interface FormShellContextValue {
  isSubmitting: boolean;
  isDirty: boolean;
  serverError: string | null;
}

const FormShellContext = createContext<FormShellContextValue>({
  isSubmitting: false,
  isDirty: false,
  serverError: null,
});

export interface FormProps<TFieldValues extends FieldValues> {
  form: UseFormReturn<TFieldValues>;
  onSubmit: (values: TFieldValues) => void | Promise<void>;
  serverError?: string | null | undefined;
  onServerErrorChange?: ((message: string | null) => void) | undefined;
  warnOnUnsavedChanges?: boolean | undefined;
  draftStorageKey?: string | undefined;
  showErrorSummary?: boolean | undefined;
  id?: string | undefined;
  className?: string | undefined;
  children: ReactNode;
}

interface FlattenedErrorItem {
  name: string;
  message: string;
}

function flattenErrors(errors: FieldErrors, prefix = ''): FlattenedErrorItem[] {
  const result: FlattenedErrorItem[] = [];
  for (const [key, value] of Object.entries(errors)) {
    if (!value) continue;
    const fullName = prefix ? `${prefix}.${key}` : key;
    if ('message' in value && typeof value.message === 'string' && value.message.length > 0) {
      result.push({ name: fullName, message: value.message });
    } else if (typeof value === 'object') {
      result.push(...flattenErrors(value as FieldErrors, fullName));
    }
  }
  return result;
}

export function Form<TFieldValues extends FieldValues>({
  form,
  onSubmit,
  serverError = null,
  onServerErrorChange,
  warnOnUnsavedChanges = false,
  draftStorageKey,
  showErrorSummary = true,
  id,
  className,
  children,
}: FormProps<TFieldValues>) {
  const { isSubmitting, isDirty, errors, submitCount } = form.formState;
  const watchedValues = draftStorageKey ? (form.watch() as Record<string, unknown>) : undefined;

  const unsaved = useUnsavedChanges({
    enabled: warnOnUnsavedChanges && isDirty && !isSubmitting,
    draftStorageKey,
    draftValue: watchedValues,
    onRestoreDraft: (draft) => {
      for (const [key, value] of Object.entries(draft)) {
        form.setValue(key as Path<TFieldValues>, value as TFieldValues[Path<TFieldValues>], {
          shouldDirty: true,
        });
      }
    },
  });

  const handleValidSubmit = form.handleSubmit(async (values) => {
    onServerErrorChange?.(null);
    try {
      await onSubmit(values);
      unsaved.clearDraft();
    } catch (error) {
      const msg = applyServerErrors(form, error);
      onServerErrorChange?.(msg);
    }
  });

  const flatErrors = submitCount > 0 ? flattenErrors(errors) : [];

  return (
    <FormProvider {...form}>
      <FormShellContext.Provider value={{ isSubmitting, isDirty, serverError }}>
        <form
          id={id}
          noValidate
          onSubmit={(event) => {
            void handleValidSubmit(event);
          }}
          className={cn('space-y-6', className)}
        >
          {draftStorageKey && unsaved.hasSavedDraft && !isDirty ? (
            <div
              role="status"
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-info-border bg-info-subtle px-3.5 py-2.5 text-xs text-info-text"
            >
              <div>
                <div className="font-semibold">Saved draft available</div>
                <p className="mt-0.5 opacity-90">
                  Restore your previous edits from this session or discard the draft.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  leftIcon={<History className="h-3.5 w-3.5" />}
                  onClick={() => {
                    unsaved.restoreDraft();
                  }}
                >
                  Restore draft
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                  onClick={() => {
                    unsaved.clearDraft();
                  }}
                >
                  Discard
                </Button>
              </div>
            </div>
          ) : null}

          {serverError ? (
            <Alert tone="danger" title="Could not save changes" description={serverError} />
          ) : null}

          {showErrorSummary && flatErrors.length > 0 ? (
            <FormErrorSummary
              errors={flatErrors}
              onFocusField={(fieldName) => {
                form.setFocus(fieldName as Path<TFieldValues>);
              }}
            />
          ) : null}

          {children}
        </form>

        <Dialog
          open={unsaved.confirmOpen}
          onOpenChange={unsaved.setConfirmOpen}
          size="xs"
          title="Discard unsaved changes?"
          description={unsaved.message}
          footer={
            <>
              <Button variant="secondary" onClick={unsaved.cancelLeave}>
                Keep editing
              </Button>
              <Button variant="destructive" onClick={unsaved.confirmLeave}>
                Discard changes
              </Button>
            </>
          }
        >
          <p className="text-sm text-text-2">
            Changes you made in this form have not been saved yet.
          </p>
        </Dialog>
      </FormShellContext.Provider>
    </FormProvider>
  );
}

export interface FormErrorSummaryProps {
  errors: readonly FlattenedErrorItem[];
  onFocusField?: ((fieldName: string) => void) | undefined;
  className?: string | undefined;
}

export function FormErrorSummary({ errors, onFocusField, className }: FormErrorSummaryProps) {
  if (errors.length === 0) return null;

  return (
    <div
      role="alert"
      aria-live="assertive"
      className={cn(
        'rounded-lg border border-danger-border bg-danger-subtle p-3.5 text-sm text-danger-text',
        className,
      )}
    >
      <div className="flex items-center gap-2 font-medium">
        <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        <span>
          Please fix {errors.length} {errors.length === 1 ? 'issue' : 'issues'} before continuing
        </span>
      </div>
      <ul className="mt-2 list-disc space-y-1 ps-6 text-xs">
        {errors.map((err) => (
          <li key={err.name}>
            {onFocusField ? (
              <button
                type="button"
                onClick={() => {
                  onFocusField(err.name);
                }}
                className="underline decoration-danger-text/50 underline-offset-2 hover:decoration-danger-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]"
              >
                {err.message}
              </button>
            ) : (
              <span>{err.message}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export interface FormFieldProps<TFieldValues extends FieldValues, TName extends Path<TFieldValues>> {
  form: UseFormReturn<TFieldValues>;
  name: TName;
  label?: ReactNode | undefined;
  helperText?: ReactNode | undefined;
  hint?: ReactNode | undefined;
  required?: boolean | undefined;
  disabled?: boolean | undefined;
  className?: string | undefined;
  render: (args: {
    field: ControllerRenderProps<TFieldValues, TName>;
    fieldState: ControllerFieldState;
    id: string;
    describedBy: string | undefined;
    invalid: boolean;
  }) => ReactNode;
}

export function FormField<TFieldValues extends FieldValues, TName extends Path<TFieldValues>>({
  form,
  name,
  label,
  helperText,
  hint,
  required,
  disabled,
  className,
  render,
}: FormFieldProps<TFieldValues, TName>) {
  return (
    <Controller
      control={form.control}
      name={name}
      render={({ field, fieldState }) => (
        <Field
          id={name}
          label={label}
          helperText={helperText}
          hint={hint}
          required={required}
          disabled={disabled}
          error={fieldState.error?.message}
          className={className}
        >
          {(ariaProps) =>
            render({
              field,
              fieldState,
              ...ariaProps,
            })
          }
        </Field>
      )}
    />
  );
}

export interface FormSectionProps {
  title: ReactNode;
  description?: ReactNode | undefined;
  columns?: 1 | 2 | undefined;
  children: ReactNode;
  className?: string | undefined;
}

export function FormSection({
  title,
  description,
  columns = 1,
  children,
  className,
}: FormSectionProps) {
  return (
    <section
      className={cn(
        'grid gap-5 border-b border-border-subtle pb-6 last:border-b-0 last:pb-0 lg:grid-cols-12',
        className,
      )}
    >
      <div className="space-y-1 lg:col-span-4">
        <h2 className="text-sm font-semibold text-text">{title}</h2>
        {description ? <p className="text-xs leading-relaxed text-text-3">{description}</p> : null}
      </div>
      <div
        className={cn(
          'grid gap-4 lg:col-span-8',
          columns === 2 ? 'sm:grid-cols-2' : 'grid-cols-1',
        )}
      >
        {children}
      </div>
    </section>
  );
}

export interface FormActionsProps {
  submitLabel?: string | undefined;
  cancelLabel?: string | undefined;
  onCancel?: (() => void) | undefined;
  sticky?: boolean | undefined;
  extra?: ReactNode | undefined;
  className?: string | undefined;
}

export function FormActions({
  submitLabel = 'Save changes',
  cancelLabel = 'Cancel',
  onCancel,
  sticky = false,
  extra,
  className,
}: FormActionsProps) {
  const { isSubmitting, isDirty } = useContext(FormShellContext);

  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-between gap-3 pt-4',
        sticky &&
          'sticky bottom-0 z-10 -mx-1 border-t border-border bg-surface/90 px-3 py-3 backdrop-blur-md',
        className,
      )}
    >
      <div className="flex items-center gap-2 text-xs text-text-3">
        {isDirty ? (
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-warning-solid" aria-hidden="true" />
            Unsaved changes
          </span>
        ) : (
          <span>All changes up to date</span>
        )}
        {extra}
      </div>

      <div className="flex items-center gap-2">
        {onCancel ? (
          <Button type="button" variant="secondary" disabled={isSubmitting} onClick={onCancel}>
            {cancelLabel}
          </Button>
        ) : null}
        <Button type="submit" variant="primary" loading={isSubmitting}>
          {submitLabel}
        </Button>
      </div>
    </div>
  );
}
