import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { MotionProvider } from '@/app/providers/MotionProvider';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import {
  Checkbox,
  ColorPicker,
  CurrencyInput,
  Input,
  NumberInput,
  OTPInput,
  PasswordInput,
  PhoneInput,
  RadioGroup,
  Rating,
  SearchInput,
  Slider,
  Switch,
  TagInput,
  Textarea,
} from '@/components/ui';

const meta: Meta<typeof Input> = {
  title: 'Inputs/Form Controls',
  component: Input,
  decorators: [
    (Story) => (
      <ThemeProvider>
        <MotionProvider>
          <div className="max-w-lg p-6">
            <Story />
          </div>
        </MotionProvider>
      </ThemeProvider>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Input>;

function FormControlsDemo() {
  const [cents, setCents] = useState(4900);
  return (
    <div className="space-y-4">
      <Input label="Workspace name" placeholder="Acme Studio" helperText="Visible to team members." clearable showCounter maxLength={40} />
      <Input label="API endpoint" error="Use an https:// URL for production endpoints." defaultValue="http://insecure.local" />
      <Textarea label="Description" placeholder="Describe your release..." showCounter maxLength={240} />
      <SearchInput label="Quick filter" enableSlashShortcut />
      <NumberInput label="Seat limit" defaultValue={10} min={1} max={500} />
      <CurrencyInput label="Monthly price" value={cents} onChange={setCents} currency="USD" />
      <PhoneInput label="Phone number" />
      <PasswordInput label="New password" showStrengthMeter autoComplete="new-password" />
      <OTPInput label="Authenticator code" />
      <TagInput label="Labels" defaultValue={['design-system', 'v1']} />
      <ColorPicker label="Brand accent" />
      <Rating label="Satisfaction" defaultValue={4.5} />
      <Slider label="Rate limit" defaultValue={[25, 75]} min={0} max={100} />
      <Checkbox label="Enable audit logging" description="Retain events for 90 days." defaultChecked />
      <RadioGroup
        label="Access level"
        defaultValue="member"
        options={[
          { value: 'member', label: 'Member', description: 'Can edit workspace resources.' },
          { value: 'admin', label: 'Admin', description: 'Full billing and security access.' },
        ]}
      />
      <Switch label="Automatic backups" description="Run daily snapshots at 02:00 UTC." defaultChecked />
    </div>
  );
}

export const TextAndSpecializedInputs: Story = {
  render: () => <FormControlsDemo />,
};
