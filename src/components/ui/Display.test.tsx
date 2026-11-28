import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MotionProvider } from '@/app/providers/MotionProvider';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import {
  Accordion,
  Avatar,
  AvatarGroup,
  Badge,
  BlurImage,
  Card,
  Carousel,
  Collapsible,
  EmptyState,
  ImageGallery,
  Marquee,
  Popover,
  Progress,
  ScrollArea,
  Separator,
  Skeleton,
  SortableList,
  SplitPane,
  StatCard,
  Tabs,
  Tag,
  Timeline,
  Tooltip,
  TooltipProvider,
  TreeView,
} from '@/components/ui';

function wrap(ui: React.ReactElement) {
  return (
    <ThemeProvider>
      <MotionProvider>
        <TooltipProvider>{ui}</TooltipProvider>
      </MotionProvider>
    </ThemeProvider>
  );
}

describe('Phase 3 Display Components', () => {
  it('renders Badge, Tag with remove, Avatar initials, and AvatarGroup overflow popover', () => {
    const onRemove = vi.fn();
    render(
      wrap(
        <div>
          <Badge tone="success" dot>
            Healthy
          </Badge>
          <Tag tone="brand" onRemove={onRemove}>
            Release
          </Tag>
          <Avatar name="Ada Lovelace" presence="online" />
          <AvatarGroup
            max={2}
            items={[
              { id: '1', name: 'Ada Lovelace' },
              { id: '2', name: 'Grace Hopper' },
              { id: '3', name: 'Alan Turing' },
            ]}
          />
        </div>,
      ),
    );

    expect(screen.getByText('Healthy')).toBeInTheDocument();
    expect(screen.getAllByText('AL')).toHaveLength(2);
    fireEvent.click(screen.getByRole('button', { name: 'Remove Release' }));
    expect(onRemove).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Show 1 more members' }));
    expect(screen.getByText('Alan Turing')).toBeInTheDocument();
  });

  it('switches Tabs, Accordion, Collapsible, and Popover', () => {
    render(
      wrap(
        <div>
          <Tabs
            items={[
              { value: 'one', label: 'First', content: <p>Panel one</p> },
              { value: 'two', label: 'Second', content: <p>Panel two</p> },
            ]}
          />
          <Accordion
            items={[{ value: 'a', title: 'Question', content: 'Answer body' }]}
          />
          <Collapsible title="More details">Hidden details</Collapsible>
          <Popover trigger={<button type="button">Open pop</button>}>
            <p>Popover content</p>
          </Popover>
          <Tooltip content="Tip">
            <button type="button">Hover target</button>
          </Tooltip>
        </div>,
      ),
    );

    expect(screen.getByText('Panel one')).toBeInTheDocument();
    fireEvent.mouseDown(screen.getByRole('tab', { name: 'Second' }));
    fireEvent.click(screen.getByRole('tab', { name: 'Second' }));
    expect(screen.getByText('Panel two')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Question' }));
    expect(screen.getByText('Answer body')).toBeVisible();

    fireEvent.click(screen.getByRole('button', { name: 'Open pop' }));
    expect(screen.getByText('Popover content')).toBeInTheDocument();
  });

  it('renders Progress, Skeleton, Separator, ScrollArea, Marquee, Card, StatCard, and EmptyState', () => {
    const onClear = vi.fn();
    render(
      wrap(
        <div>
          <Progress value={60} label="Sync" showValue />
          <Skeleton variant="text" lines={2} />
          <Separator label="OR" />
          <ScrollArea className="h-20">
            <div>Scrollable content</div>
          </ScrollArea>
          <Marquee>
            <span>Partner A</span>
          </Marquee>
          <Card interactive>Card body</Card>
          <StatCard
            label="Active users"
            value={1250}
            delta={{ value: '+12%', trend: 'up' }}
            sparkline={[10, 20, 30]}
          />
          <EmptyState
            variant="no-results"
            title="No matches"
            description="Adjust filters."
            primaryAction={{ label: 'Clear filters', onClick: onClear }}
          />
        </div>,
      ),
    );

    expect(screen.getByText('60%')).toBeInTheDocument();
    expect(screen.getByText('OR')).toBeInTheDocument();
    expect(screen.getByText(/increased by \+12%/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it('supports TreeView keyboard navigation, SplitPane keyboard resize, Carousel, ImageGallery, BlurImage, SortableList, and Timeline', () => {
    const onSelect = vi.fn();
    render(
      wrap(
        <div>
          <TreeView
            onSelect={onSelect}
            nodes={[
              {
                id: 'root',
                label: 'Root',
                children: [{ id: 'child', label: 'Child' }],
              },
            ]}
          />
          <SplitPane defaultRatio={50} first={<div>Pane 1</div>} second={<div>Pane 2</div>} />
          <Carousel
            slides={[
              { id: 's1', content: <div>Slide A</div> },
              { id: 's2', content: <div>Slide B</div> },
            ]}
          />
          <ImageGallery images={[{ id: 'img1', src: 'https://example.com/a.png', alt: 'Demo photo' }]} />
          <BlurImage src="https://example.com/b.png" alt="Blur demo" width={100} height={100} />
          <SortableList
            items={[
              { id: '1', label: 'Item One' },
              { id: '2', label: 'Item Two' },
            ]}
            onReorder={() => undefined}
          />
          <Timeline
            items={[
              {
                id: 't1',
                actor: { name: 'Ada' },
                title: 'deployed release',
                timestamp: '2026-11-27T12:00:00Z',
                tone: 'success',
              },
            ]}
          />
        </div>,
      ),
    );

    const rootItem = screen.getByRole('treeitem', { name: 'Root' });
    fireEvent.keyDown(rootItem, { key: 'ArrowRight' });
    expect(screen.getByRole('treeitem', { name: 'Child' })).toBeInTheDocument();

    const separator = screen.getByRole('slider', { name: 'Resize split pane' });
    fireEvent.keyDown(separator, { key: 'ArrowRight', shiftKey: true });
    expect(separator).toHaveAttribute('aria-valuenow', '60');

    fireEvent.click(screen.getByRole('button', { name: /Open Demo photo in lightbox/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});
