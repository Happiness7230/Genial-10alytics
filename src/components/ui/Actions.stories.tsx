import type { Meta, StoryObj } from '@storybook/react';
import { Bold, Italic, Plus, Sparkles, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { MotionProvider } from '@/app/providers/MotionProvider';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import {
  Button,
  ButtonGroup,
  CopyButton,
  IconButton,
  SegmentedControl,
  SplitButton,
  Toggle,
} from '@/components/ui';

const meta: Meta<typeof Button> = {
  title: 'Actions/Button & Controls',
  component: Button,
  decorators: [
    (Story) => (
      <ThemeProvider>
        <MotionProvider>
          <div className="p-6">
            <Story />
          </div>
        </MotionProvider>
      </ThemeProvider>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Button>;

export const AllVariants: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="primary">Save changes</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="destructive" leftIcon={<Trash2 className="h-4 w-4" />}>
        Delete
      </Button>
      <Button variant="link">Learn more</Button>
      <Button variant="premium" leftIcon={<Sparkles className="h-4 w-4" />}>
        Upgrade plan
      </Button>
    </div>
  ),
};

export const SizesAndStates: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button size="sm">Small</Button>
      <Button size="md">Medium</Button>
      <Button size="lg">Large</Button>
      <Button loading>Saving</Button>
      <Button disabled>Disabled</Button>
      <IconButton aria-label="Create item" variant="secondary">
        <Plus className="h-4 w-4" />
      </IconButton>
      <CopyButton value="https://genial.example.com" label="Copy link" />
    </div>
  ),
};

function GroupsAndTogglesDemo() {
  const [tab, setTab] = useState('overview');
  return (
    <div className="flex flex-col items-start gap-4">
      <ButtonGroup>
        <Button variant="outline">Day</Button>
        <Button variant="outline">Week</Button>
        <Button variant="outline">Month</Button>
      </ButtonGroup>

      <SplitButton
        label="Publish release"
        onPrimaryClick={() => undefined}
        actions={[
          { id: 'draft', label: 'Save as draft', onSelect: () => undefined },
          { id: 'schedule', label: 'Schedule publish', onSelect: () => undefined },
        ]}
      />

      <div className="flex items-center gap-2">
        <Toggle aria-label="Bold">
          <Bold className="h-4 w-4" />
        </Toggle>
        <Toggle aria-label="Italic">
          <Italic className="h-4 w-4" />
        </Toggle>
      </div>

      <SegmentedControl
        ariaLabel="View mode"
        value={tab}
        onValueChange={setTab}
        options={[
          { value: 'overview', label: 'Overview' },
          { value: 'activity', label: 'Activity' },
          { value: 'settings', label: 'Settings' },
        ]}
      />
    </div>
  );
}

export const GroupsAndToggles: Story = {
  render: () => <GroupsAndTogglesDemo />,
};
