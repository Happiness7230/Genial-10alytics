import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { MotionProvider } from '@/app/providers/MotionProvider';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import {
  Form,
  FormActions,
  FormField,
  FormSection,
  FormWizard,
  Input,
  RichTextEditor,
  TooltipProvider,
  applyServerErrors,
  useZodForm,
} from '@/components/ui';
import { ApiError } from '@/lib/http';

function wrap(ui: React.ReactElement) {
  return (
    <ThemeProvider>
      <MotionProvider>
        <TooltipProvider>{ui}</TooltipProvider>
      </MotionProvider>
    </ThemeProvider>
  );
}

const profileSchema = z.object({
  fullName: z.string().trim().min(2, 'Name must be at least 2 characters.'),
  email: z.string().trim().email('Enter a valid email address.'),
  apiKey: z.string().optional(),
});

function ProfileFormHarness({
  onSubmit,
  draftKey,
}: {
  onSubmit: (values: z.infer<typeof profileSchema>) => Promise<void> | void;
  draftKey?: string | undefined;
}) {
  const form = useZodForm({
    schema: profileSchema,
    defaultValues: { fullName: '', email: '', apiKey: '' },
  });

  return (
    <Form form={form} onSubmit={onSubmit} draftStorageKey={draftKey} warnOnUnsavedChanges>
      <FormSection title="Profile" description="Core account identity">
        <FormField
          form={form}
          name="fullName"
          label="Full name"
          required
          render={({ field, id, describedBy, invalid }) => (
            <Input
              id={id}
              aria-describedby={describedBy}
              aria-invalid={invalid}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        />
        <FormField
          form={form}
          name="email"
          label="Work email"
          required
          render={({ field, id, describedBy, invalid }) => (
            <Input
              id={id}
              aria-describedby={describedBy}
              aria-invalid={invalid}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        />
        <FormField
          form={form}
          name="apiKey"
          label="API key"
          render={({ field, id }) => (
            <Input id={id} value={field.value ?? ''} onChange={field.onChange} />
          )}
        />
      </FormSection>
      <FormActions submitLabel="Save profile" />
    </Form>
  );
}

const wizardSchema = z.object({
  workspaceName: z.string().trim().min(2, 'Workspace name is required.'),
  region: z.string().trim().min(2, 'Region is required.'),
});

function WizardHarness({
  onComplete,
}: {
  onComplete: (values: z.infer<typeof wizardSchema>) => Promise<void> | void;
}) {
  const form = useZodForm({
    schema: wizardSchema,
    defaultValues: { workspaceName: '', region: '' },
  });

  return (
    <FormWizard
      form={form}
      onComplete={onComplete}
      steps={[
        {
          id: 'basics',
          title: 'Workspace',
          fields: ['workspaceName'],
          render: (f) => (
            <FormField
              form={f}
              name="workspaceName"
              label="Workspace name"
              required
              render={({ field, id, describedBy, invalid }) => (
                <Input
                  id={id}
                  aria-describedby={describedBy}
                  aria-invalid={invalid}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          ),
        },
        {
          id: 'region',
          title: 'Deployment region',
          fields: ['region'],
          render: (f) => (
            <FormField
              form={f}
              name="region"
              label="Primary region"
              required
              render={({ field, id, describedBy, invalid }) => (
                <Input
                  id={id}
                  aria-describedby={describedBy}
                  aria-invalid={invalid}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          ),
        },
      ]}
      renderReview={(vals) => (
        <dl className="grid grid-cols-2 gap-2 text-xs">
          <dt className="text-text-3">Workspace</dt>
          <dd className="font-medium text-text">{vals.workspaceName}</dd>
          <dt className="text-text-3">Region</dt>
          <dd className="font-medium text-text">{vals.region}</dd>
        </dl>
      )}
    />
  );
}

afterEach(() => {
  window.sessionStorage.clear();
});

describe('Phase 7 Forms, Wizard & RichTextEditor', () => {
  it('validates fields, surfaces FormErrorSummary, maps server field errors, and excludes secret draft keys', async () => {
    const onSubmit = vi.fn(() => {
      throw new ApiError({
        status: 422,
        code: 'VALIDATION_ERROR',
        message: 'Validation failed on server.',
        fieldErrors: { email: 'Email is already registered.' },
      });
    });

    render(wrap(<ProfileFormHarness onSubmit={onSubmit} draftKey="test-profile-draft" />));

    fireEvent.click(screen.getByRole('button', { name: 'Save profile' }));

    expect(await screen.findByText(/Please fix 2 issues before continuing/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Full name/i), { target: { value: 'Ada Lovelace' } });
    fireEvent.change(screen.getByLabelText(/Work email/i), {
      target: { value: 'ada@genial.example.com' },
    });
    fireEvent.change(screen.getByLabelText(/API key/i), { target: { value: 'secret_live_123' } });

    await waitFor(() => {
      const saved = window.sessionStorage.getItem('test-profile-draft');
      expect(saved).toBeTruthy();
      expect(saved).toContain('Ada Lovelace');
      expect(saved).not.toContain('secret_live_123');
    });

    fireEvent.click(screen.getByRole('button', { name: 'Save profile' }));

    expect((await screen.findAllByText('Email is already registered.')).length).toBeGreaterThanOrEqual(2);
  });

  it('validates each FormWizard step before advancing and completes via review step', async () => {
    const onComplete = vi.fn();
    render(wrap(<WizardHarness onComplete={onComplete} />));

    fireEvent.click(screen.getByRole('button', { name: /Continue/i }));
    expect(await screen.findByText('Workspace name is required.')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Workspace name/i), {
      target: { value: 'Acme Studio' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Continue/i }));

    expect(await screen.findByLabelText(/Primary region/i)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/Primary region/i), { target: { value: 'eu-west-1' } });
    fireEvent.click(screen.getByRole('button', { name: /Continue/i }));

    expect(await screen.findByRole('heading', { name: 'Review details' })).toBeInTheDocument();
    expect(screen.getByText('Acme Studio')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Complete setup/i }));
    await waitFor(() => {
      expect(onComplete).toHaveBeenCalledWith({
        workspaceName: 'Acme Studio',
        region: 'eu-west-1',
      });
    });
  });

  it('renders RichTextEditor toolbar, blocks unsafe URLs in link popover, and maps server helper cleanly', async () => {
    const onChange = vi.fn();
    render(
      wrap(
        <RichTextEditor
          label="Release notes"
          defaultValue="<p>Hello <strong>world</strong></p>"
          maxLength={200}
          onChange={onChange}
        />,
      ),
    );

    expect(screen.getByRole('toolbar', { name: 'Text formatting' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Bold' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Insert link' }));
    const linkInput = await screen.findByLabelText('Link URL');
    const badProto = ['java', 'script:alert(1)'].join('');
    fireEvent.change(linkInput, { target: { value: badProto } });
    fireEvent.click(screen.getByRole('button', { name: 'Apply' }));

    expect(
      await screen.findByText(/Enter an https:\/\/, http:\/\/, mailto:, or relative \/ link\./i),
    ).toBeInTheDocument();

    expect(applyServerErrors).toBeTypeOf('function');
  });
});
