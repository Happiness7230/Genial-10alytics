import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { z } from 'zod';
import {
  Form,
  FormActions,
  FormField,
  FormSection,
  FormWizard,
  Input,
  RichTextEditor,
  Select,
  useZodForm,
} from '@/components/ui';

const meta: Meta = {
  title: 'Forms & Editor/Phase 7',
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj;

const orgSchema = z.object({
  name: z.string().min(2, 'Enter an organization name.'),
  domain: z.string().min(3, 'Enter a valid domain.'),
  plan: z.string().min(1, 'Select a plan.'),
});

function FormStory() {
  const form = useZodForm({
    schema: orgSchema,
    defaultValues: { name: 'Genial Studio', domain: 'genial.dev', plan: 'pro' },
  });

  return (
    <div className="mx-auto max-w-3xl rounded-xl border border-border bg-surface p-6 shadow-e1">
      <Form
        form={form}
        warnOnUnsavedChanges
        onSubmit={() => Promise.resolve()}
      >
        <FormSection title="Organization" description="Appears across billing invoices and emails." columns={2}>
          <FormField
            form={form}
            name="name"
            label="Organization name"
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
          <FormField
            form={form}
            name="domain"
            label="Primary domain"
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
          <FormField
            form={form}
            name="plan"
            label="Plan tier"
            render={({ field, id }) => (
              <Select
                id={id}
                value={field.value}
                onValueChange={field.onChange}
                options={[
                  { value: 'starter', label: 'Starter' },
                  { value: 'pro', label: 'Pro' },
                  { value: 'enterprise', label: 'Enterprise' },
                ]}
              />
            )}
          />
        </FormSection>
        <FormActions />
      </Form>
    </div>
  );
}

export const TypedZodForm: Story = {
  render: () => <FormStory />,
};

function WizardStory() {
  const form = useZodForm({
    schema: orgSchema,
    defaultValues: { name: 'Acme Labs', domain: 'acme.dev', plan: 'pro' },
  });
  return (
    <div className="mx-auto max-w-2xl">
      <FormWizard
        form={form}
        onComplete={() => Promise.resolve()}
        steps={[
          {
            id: 'org',
            title: 'Organization',
            fields: ['name', 'domain'],
            render: (f) => (
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  form={f}
                  name="name"
                  label="Name"
                  required
                  render={({ field, id }) => (
                    <Input id={id} value={field.value} onChange={field.onChange} />
                  )}
                />
                <FormField
                  form={f}
                  name="domain"
                  label="Domain"
                  required
                  render={({ field, id }) => (
                    <Input id={id} value={field.value} onChange={field.onChange} />
                  )}
                />
              </div>
            ),
          },
          {
            id: 'tier',
            title: 'Plan',
            fields: ['plan'],
            render: (f) => (
              <FormField
                form={f}
                name="plan"
                label="Select tier"
                render={({ field, id }) => (
                  <Select
                    id={id}
                    value={field.value}
                    onValueChange={field.onChange}
                    options={[
                      { value: 'starter', label: 'Starter' },
                      { value: 'pro', label: 'Pro' },
                    ]}
                  />
                )}
              />
            ),
          },
        ]}
        renderReview={(v) => (
          <pre className="rounded-md bg-surface-2 p-3 font-mono text-xs">{JSON.stringify(v, null, 2)}</pre>
        )}
      />
    </div>
  );
}

export const MultiStepWizard: Story = {
  render: () => <WizardStory />,
};

function EditorStory() {
  const [html, setHtml] = useState('<h2>Changelog v2.4</h2><p>Added high-contrast focus rings and <strong>OKLCH</strong> scales.</p>');
  return (
    <div className="mx-auto max-w-2xl">
      <RichTextEditor
        label="Release notes"
        value={html}
        maxLength={1000}
        onChange={setHtml}
      />
    </div>
  );
}

export const RichText: Story = {
  render: () => <EditorStory />,
};
