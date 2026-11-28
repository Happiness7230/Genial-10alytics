import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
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

function wrap(ui: React.ReactElement) {
  return (
    <ThemeProvider>
      <MotionProvider>{ui}</MotionProvider>
    </ThemeProvider>
  );
}

describe('Phase 2 Actions', () => {
  it('blocks clicks and exposes aria-busy when Button is loading', () => {
    const onClick = vi.fn();
    render(
      wrap(
        <Button loading onClick={onClick}>
          Save changes
        </Button>,
      ),
    );
    const btn = screen.getByRole('button');
    expect(btn).toHaveAttribute('aria-busy', 'true');
    expect(btn).toBeDisabled();
    fireEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('renders all Button variants and supports asChild', () => {
    render(
      wrap(
        <Button asChild variant="premium">
          <a href="/upgrade">Upgrade</a>
        </Button>,
      ),
    );
    const link = screen.getByRole('link', { name: 'Upgrade' });
    expect(link).toHaveAttribute('href', '/upgrade');
  });

  it('renders IconButton with enforced aria-label and ButtonGroup', () => {
    render(
      wrap(
        <ButtonGroup>
          <IconButton aria-label="Add row">+</IconButton>
          <Button variant="secondary">Export</Button>
        </ButtonGroup>,
      ),
    );
    expect(screen.getByRole('group')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add row' })).toBeInTheDocument();
  });

  it('handles SplitButton primary click and dropdown action', () => {
    const onPrimary = vi.fn();
    const onDraft = vi.fn();
    render(
      wrap(
        <SplitButton
          label="Publish"
          onPrimaryClick={onPrimary}
          actions={[{ id: 'draft', label: 'Save draft', onSelect: onDraft }]}
        />,
      ),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Publish' }));
    expect(onPrimary).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'More actions' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Save draft' }));
    expect(onDraft).toHaveBeenCalledTimes(1);
  });

  it('switches Toggle and SegmentedControl values', () => {
    const onTab = vi.fn();
    render(
      wrap(
        <div>
          <Toggle aria-label="Pin item">Pin</Toggle>
          <SegmentedControl
            ariaLabel="Period"
            value="day"
            onValueChange={onTab}
            options={[
              { value: 'day', label: 'Day' },
              { value: 'week', label: 'Week' },
            ]}
          />
        </div>,
      ),
    );

    const pin = screen.getByRole('button', { name: 'Pin item' });
    expect(pin).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(pin);
    expect(pin).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(screen.getByRole('radio', { name: 'Week' }));
    expect(onTab).toHaveBeenCalledWith('week');
  });

  it('copies text and announces Copied in CopyButton', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });

    render(wrap(<CopyButton value="secret-id-42" label="Copy ID" />));
    fireEvent.click(screen.getByRole('button', { name: /Copy ID/i }));

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith('secret-id-42');
      expect(screen.getByRole('button', { name: 'Copied' })).toBeInTheDocument();
    });
  });
});
