import type { Meta, StoryObj } from '@storybook/react';
import { MotionProvider } from '@/app/providers/MotionProvider';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import {
  CodeBlock,
  Combobox,
  DatePicker,
  DateRangePicker,
  FileUpload,
  JSONViewer,
  MarkdownViewer,
  Select,
  TimePicker,
} from '@/components/ui';

const meta: Meta<typeof Select> = {
  title: 'Inputs/Pickers, Uploads & Viewers',
  component: Select,
  decorators: [
    (Story) => (
      <ThemeProvider>
        <MotionProvider>
          <div className="max-w-xl p-6">
            <Story />
          </div>
        </MotionProvider>
      </ThemeProvider>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Select>;

export const PickersAndViewers: Story = {
  render: () => (
    <div className="space-y-5">
      <Select
        label="Region"
        clearable
        options={[
          { value: 'us-east', label: 'US East (Virginia)', group: 'Americas' },
          { value: 'eu-west', label: 'EU West (Frankfurt)', group: 'Europe' },
        ]}
      />
      <Combobox
        label="Assignees"
        multiple
        defaultValue={['ada']}
        options={[
          { value: 'ada', label: 'Ada Lovelace', description: 'Principal Engineer' },
          { value: 'grace', label: 'Grace Hopper', description: 'Systems Architect' },
          { value: 'alan', label: 'Alan Turing', description: 'Security Lead' },
        ]}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <DatePicker label="Release date" defaultValue="2026-12-01" />
        <TimePicker label="Window start" defaultValue="09:30" />
      </div>
      <DateRangePicker label="Reporting window" />
      <FileUpload label="Attachments" />
      <CodeBlock
        filename="tokens.ts"
        language="typescript"
        code={`export const brand = '#5E6AD2';\nexport const density = 'comfortable';`}
      />
      <JSONViewer
        data={{
          workspace: 'Genial',
          apiKey: 'gn_live_super_secret_key_9981',
          features: ['oklch', 'csp'],
        }}
      />
      <MarkdownViewer markdown={'## Release notes\n\n- Added **OKLCH** palette\n- Enforced `SafeHtml`'} />
    </div>
  ),
};
