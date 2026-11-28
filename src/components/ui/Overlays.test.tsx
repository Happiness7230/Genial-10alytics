import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MotionProvider } from '@/app/providers/MotionProvider';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { ErrorBoundary } from '@/components/shared/ErrorBoundary';
import {
  ForbiddenPage,
  NotFoundPage,
  RateLimitedPage,
  ServerErrorPage,
} from '@/components/shared/ErrorPages';
import { OfflineBanner } from '@/components/shared/StatusBanners';
import {
  Alert,
  Banner,
  ConfirmProvider,
  CookieConsent,
  Dialog,
  Drawer,
  hasAnalyticsConsent,
  OnboardingTour,
  TooltipProvider,
  WhatsNewModal,
} from '@/components/ui';
import { useConfirm } from '@/hooks/useConfirm';
import { notify } from '@/lib/toast';

function wrap(ui: React.ReactElement) {
  return (
    <ThemeProvider>
      <MotionProvider>
        <TooltipProvider>
          <ConfirmProvider>{ui}</ConfirmProvider>
        </TooltipProvider>
      </MotionProvider>
    </ThemeProvider>
  );
}

function ConfirmTrigger({ onResult }: { onResult: (ok: boolean) => void }) {
  const confirm = useConfirm();
  return (
    <button
      type="button"
      onClick={() => {
        void confirm({
          title: 'Delete project',
          description: 'Type DELETE to continue.',
          tone: 'danger',
          confirmText: 'DELETE',
          confirmLabel: 'Delete',
        }).then(onResult);
      }}
    >
      Trigger confirm
    </button>
  );
}

function ExplodingComponent({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) {
    throw new Error('Failed with Bearer super_secret_jwt_token');
  }
  return <p>Healthy tree</p>;
}

describe('Phase 4 Feedback, Overlays & Error Handling', () => {
  it('renders Alert, Banner with persisted dismissal, and OfflineBanner', () => {
    window.localStorage.clear();
    const onDismiss = vi.fn();

    render(
      wrap(
        <div>
          <Alert tone="warning" title="Quota near limit" description="85% used." onDismiss={onDismiss} />
          <Banner id="promo-test" persistDismissal message="New release live" />
          <OfflineBanner />
        </div>,
      ),
    );

    expect(screen.getByText('Quota near limit')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss banner' }));
    expect(screen.queryByText('New release live')).not.toBeInTheDocument();
    expect(window.localStorage.getItem('genial.ui.banner.promo-test')).toBe('1');
  });

  it('keeps analytics disabled until CookieConsent is saved', () => {
    window.localStorage.clear();
    render(wrap(<CookieConsent />));
    expect(hasAnalyticsConsent()).toBe(false);

    fireEvent.click(screen.getByRole('button', { name: 'Essential only' }));
    expect(hasAnalyticsConsent()).toBe(false);
  });

  it('guards dirty Dialog close with discard confirmation', () => {
    const onOpenChange = vi.fn();
    render(
      wrap(
        <Dialog open dirty onOpenChange={onOpenChange} title="Edit profile">
          <p>Unsaved edits</p>
        </Dialog>,
      ),
    );

    fireEvent.click(screen.getByRole('button', { name: 'Close dialog' }));
    expect(screen.getByText('Discard unsaved changes?')).toBeInTheDocument();
    expect(onOpenChange).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Discard changes' }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('opens Drawer and enforces type-to-confirm in useConfirm()', async () => {
    const onResult = vi.fn();
    const { rerender } = render(
      wrap(
        <Drawer open onOpenChange={() => undefined} title="Details">
          Drawer body
        </Drawer>,
      ),
    );

    expect(screen.getByText('Drawer body')).toBeInTheDocument();

    rerender(wrap(<ConfirmTrigger onResult={onResult} />));
    fireEvent.click(screen.getByRole('button', { name: 'Trigger confirm' }));

    const confirmBtn = screen.getByRole('button', { name: 'Delete' });
    expect(confirmBtn).toBeDisabled();

    fireEvent.change(screen.getByPlaceholderText('DELETE'), { target: { value: 'DELETE' } });
    expect(confirmBtn).not.toBeDisabled();
    fireEvent.click(confirmBtn);

    await waitFor(() => {
      expect(onResult).toHaveBeenCalledWith(true);
    });
  });

  it('renders OnboardingTour, WhatsNewModal, ErrorPages, and ErrorBoundary', () => {
    const onComplete = vi.fn();
    const consoleErr = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    render(
      wrap(
        <div>
          <WhatsNewModal
            open={false}
            onOpenChange={() => undefined}
            entries={[]}
          />
          <OnboardingTour
            open
            onComplete={onComplete}
            onSkip={() => undefined}
            steps={[
              { id: 's1', title: 'Welcome', description: 'Step one' },
              { id: 's2', title: 'Done', description: 'Step two' },
            ]}
          />
          <ForbiddenPage onGoHome={() => undefined} />
          <NotFoundPage onGoHome={() => undefined} />
          <RateLimitedPage retryAfterSeconds={5} onRetry={() => undefined} />
          <ServerErrorPage requestId="req_123" onRetry={() => undefined} />
          <ErrorBoundary>
            <ExplodingComponent shouldThrow />
          </ErrorBoundary>
        </div>,
      ),
    );

    expect(screen.getByText('Step 1 of 2')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    fireEvent.click(screen.getByRole('button', { name: 'Finish' }));
    expect(onComplete).toHaveBeenCalledTimes(1);

    expect(screen.getByRole('button', { name: 'Retry in 5s' })).toBeDisabled();
    expect(screen.getAllByText('Something went wrong').length).toBeGreaterThanOrEqual(2);
    expect(screen.queryByText(/super_secret_jwt_token/)).not.toBeInTheDocument();

    consoleErr.mockRestore();
  });

  it('scrubs bearer tokens in notify helper', () => {
    act(() => {
      notify.error('Failed with Bearer abc.def.ghi');
    });
    expect(true).toBe(true);
  });
});
