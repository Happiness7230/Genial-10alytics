import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { MotionProvider } from '@/app/providers/MotionProvider';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import {
  Accordion,
  Avatar,
  AvatarGroup,
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Collapsible,
  EmptyState,
  Progress,
  Separator,
  Skeleton,
  SortableList,
  SplitPane,
  StatCard,
  StatGrid,
  Tabs,
  Tag,
  Timeline,
  Tooltip,
  TooltipProvider,
  TreeView,
} from '@/components/ui';

const meta: Meta<typeof Card> = {
  title: 'Display/Primitives & Data Views',
  component: Card,
  decorators: [
    (Story) => (
      <ThemeProvider>
        <MotionProvider>
          <TooltipProvider>
            <div className="max-w-4xl space-y-6 p-6">
              <Story />
            </div>
          </TooltipProvider>
        </MotionProvider>
      </ThemeProvider>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Card>;

function DisplayShowcase() {
  const [order, setOrder] = useState([
    { id: '1', label: 'Design tokens & OKLCH palette' },
    { id: '2', label: 'Strict CSP headers & nonce injection' },
    { id: '3', label: 'Accessible keyboard overlays' },
  ]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="brand" dot>Active</Badge>
        <Badge tone="success" variant="solid">Verified</Badge>
        <Badge tone="warning" variant="outline">Pending</Badge>
        <Tag tone="brand" onRemove={() => undefined}>TypeScript</Tag>
        <Tooltip content="Workspace owner" shortcut="⌘K">
          <span>
            <Avatar name="Ada Lovelace" presence="online" size="sm" />
          </span>
        </Tooltip>
        <AvatarGroup
          max={3}
          items={[
            { id: '1', name: 'Ada Lovelace' },
            { id: '2', name: 'Grace Hopper' },
            { id: '3', name: 'Alan Turing' },
            { id: '4', name: 'Barbara Liskov' },
          ]}
        />
      </div>

      <StatGrid columns={2}>
        <StatCard
          label="Monthly recurring revenue"
          value={48290}
          formatValue={(v) => `$${Math.round(v).toLocaleString('en-US')}`}
          delta={{ value: '+14.2%', trend: 'up' }}
          sparkline={[18, 22, 20, 29, 34, 41, 48]}
        />
        <StatCard
          label="Median latency"
          value={42}
          formatValue={(v) => `${Math.round(v)} ms`}
          delta={{ value: '-8.4%', trend: 'down', positiveIsGood: true }}
          sparkline={[62, 58, 55, 49, 46, 44, 42]}
        />
      </StatGrid>

      <Tabs
        items={[
          {
            value: 'overview',
            label: 'Overview',
            content: (
              <Card interactive spotlight>
                <CardHeader>
                  <CardTitle>Interactive spotlight card</CardTitle>
                </CardHeader>
                <CardContent>Hover with a fine pointer to see the subtle brand spotlight.</CardContent>
              </Card>
            ),
          },
          {
            value: 'activity',
            label: 'Activity',
            content: (
              <Timeline
                items={[
                  {
                    id: 'ev1',
                    actor: { name: 'Ada Lovelace' },
                    title: 'enforced Content-Security-Policy',
                    timestamp: '2026-11-27T20:00:00Z',
                    tone: 'success',
                  },
                ]}
              />
            ),
          },
        ]}
      />

      <Accordion
        items={[
          { value: 'a1', title: 'Zero layout shift', content: 'Skeletons mirror final dimensions.' },
          { value: 'a2', title: 'OKLCH uniformity', content: 'Consistent perceptual lightness.' },
        ]}
      />

      <Collapsible title="Advanced token details">
        <Progress value={72} label="Build verification" showValue />
        <Separator label="Loading preview" className="my-3" />
        <Skeleton variant="text" lines={2} />
      </Collapsible>

      <SortableList items={order} onReorder={setOrder} />

      <SplitPane
        className="h-40"
        first={<div className="p-3 text-xs text-text-2">Left navigation pane</div>}
        second={
          <div className="p-3">
            <TreeView
              defaultExpandedIds={['src']}
              nodes={[
                {
                  id: 'src',
                  label: 'src',
                  children: [
                    { id: 'tokens', label: 'tokens.css' },
                    { id: 'theme', label: 'theme.ts' },
                  ],
                },
              ]}
            />
          </div>
        }
      />

      <EmptyState
        variant="no-results"
        title="No matching records"
        description="Try adjusting your filters or search query."
        primaryAction={{ label: 'Clear filters', onClick: () => undefined }}
      />
    </div>
  );
}

export const Showcase: Story = {
  render: () => <DisplayShowcase />,
};
