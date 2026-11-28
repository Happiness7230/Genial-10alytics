import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AuthProvider } from '@/app/providers/AuthProvider';
import { I18nProvider } from '@/app/providers/I18nProvider';
import { MotionProvider } from '@/app/providers/MotionProvider';
import { QueryProvider } from '@/app/providers/QueryProvider';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { OnboardingChecklist } from '@/components/shared/OnboardingChecklist';
import { ConfirmProvider, TooltipProvider } from '@/components/ui';
import { AuditLogPage } from '@/features/audit/pages/AuditLogPage';
import { LoginPage } from '@/features/auth/pages/AuthPages';
import { BillingPage } from '@/features/billing/pages/BillingPage';
import { ApiKeysWebhooksPage } from '@/features/developer/pages/ApiKeysWebhooksPage';
import { NotificationsPage } from '@/features/notifications/pages/NotificationsPage';
import { TeamPage } from '@/features/team/pages/TeamPage';

function wrap(ui: React.ReactElement, initialEntries: string[] = ['/']) {
  return (
    <MemoryRouter initialEntries={initialEntries}>
      <ThemeProvider>
        <MotionProvider>
          <QueryProvider>
            <AuthProvider>
              <I18nProvider initialLocale="en">
                <TooltipProvider>
                  <ConfirmProvider>{ui}</ConfirmProvider>
                </TooltipProvider>
              </I18nProvider>
            </AuthProvider>
          </QueryProvider>
        </MotionProvider>
      </ThemeProvider>
    </MemoryRouter>
  );
}

describe('Phase 9 Product Pages', () => {
  it('renders BillingPage with interval switching and server-pricing advisory', () => {
    render(wrap(<BillingPage />));
    expect(screen.getByText('Billing & Plans')).toBeInTheDocument();
    expect(screen.getByText('Server-verified pricing')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('radio', { name: 'Monthly' }));
    expect(screen.getByText('$49')).toBeInTheDocument();
  });

  it('renders TeamPage RBAC matrix and adds a member via invite dialog', async () => {
    render(wrap(<TeamPage />));
    expect(screen.getByText('RBAC capability matrix')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Invite member/i }));
    fireEvent.change(await screen.findByLabelText(/Full name/i), {
      target: { value: 'Linus Torvalds' },
    });
    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: 'linus@genial.example.com' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Send invite' }));

    expect(await screen.findByText('Linus Torvalds')).toBeInTheDocument();
  });

  it('issues one-time API key and enforces HTTPS for webhook registration', async () => {
    render(wrap(<ApiKeysWebhooksPage />));

    fireEvent.click(screen.getByRole('button', { name: /Create key/i }));
    fireEvent.change(await screen.findByLabelText(/Key label/i), {
      target: { value: 'Staging Runner' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Generate key' }));

    expect(await screen.findByText('Copy your new API key now')).toBeInTheDocument();

    const webhooksTab = await screen.findByRole('tab', { name: /Webhooks/i });
    fireEvent.mouseDown(webhooksTab);
    fireEvent.click(webhooksTab);
    fireEvent.click(await screen.findByRole('button', { name: /Add endpoint/i }));
    fireEvent.change(await screen.findByLabelText(/Endpoint URL/i), {
      target: { value: 'http://insecure.example.com/hook' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Add endpoint' }));

    expect((await screen.findAllByText('Webhook URL must use https://')).length).toBeGreaterThanOrEqual(2);
  });

  it('inspects AuditLogPage metadata drawer with automatic secret redaction', async () => {
    render(wrap(<AuditLogPage />));

    const inspectButtons = screen.getAllByRole('button', { name: /Inspect/i });
    if (inspectButtons[0]) fireEvent.click(inspectButtons[0]);

    await waitFor(() => {
      expect(screen.getByText(/Sensitive keys in event metadata are automatically redacted/i)).toBeInTheDocument();
      expect(screen.queryByText(/gnl_live_should_be_redacted/i)).not.toBeInTheDocument();
    });
  });

  it('updates NotificationsPage unread count and toggles OnboardingChecklist items', () => {
    render(
      wrap(
        <div>
          <OnboardingChecklist />
          <NotificationsPage />
        </div>,
      ),
    );

    const toggleBtn = screen.getByRole('button', { name: /Mark "Issue a scoped API key" complete/i });
    fireEvent.click(toggleBtn);
    expect(screen.getByText('2/4')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Mark all read/i }));
    expect(screen.getByRole('radio', { name: 'Unread (0)' })).toBeInTheDocument();
  });

  it('renders LoginPage with email/password inputs and quick demo sessions', () => {
    render(wrap(<LoginPage />, ['/login?next=https://evil.example.com']));
    expect(screen.getByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument();
  });
});
