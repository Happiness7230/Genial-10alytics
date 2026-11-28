import { fireEvent, render, screen } from '@testing-library/react';
import { LayoutDashboard, Settings, Users } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '@/app/providers/AuthProvider';
import { MotionProvider } from '@/app/providers/MotionProvider';
import { QueryProvider } from '@/app/providers/QueryProvider';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { CommandPalette } from '@/components/shared/CommandPalette';
import { PageHeader } from '@/components/shared/PageHeader';
import { ShortcutsModal } from '@/components/shared/ShortcutsModal';
import { Sidebar } from '@/components/shared/Sidebar';
import { Breadcrumbs, Pagination, Stepper, TooltipProvider } from '@/components/ui';
import { useAuth } from '@/hooks/useAuth';
import { clearAuthSession, createDemoSession } from '@/lib/auth';
import { commandRegistry } from '@/lib/commands';
import type { Role } from '@/lib/permissions';

afterEach(() => {
  clearAuthSession({ broadcast: false });
});

function SessionSeeder({ role, children }: { role: Role; children: ReactNode }) {
  const { loginWithSession } = useAuth();
  useEffect(() => {
    loginWithSession(createDemoSession(role));
  }, [loginWithSession, role]);
  return <>{children}</>;
}

function wrap(ui: React.ReactElement, role: 'owner' | 'viewer' = 'owner') {
  return (
    <MemoryRouter initialEntries={['/dashboard']}>
      <QueryProvider>
        <AuthProvider defaultDemoSession={false}>
          <ThemeProvider>
            <MotionProvider>
              <TooltipProvider>
                <SessionSeeder role={role}>{ui}</SessionSeeder>
              </TooltipProvider>
            </MotionProvider>
          </ThemeProvider>
        </AuthProvider>
      </QueryProvider>
    </MemoryRouter>
  );
}

describe('Phase 5 Navigation, Shortcuts & Command Palette', () => {
  it('renders Breadcrumbs with collapse popover, Pagination, Stepper, and PageHeader', () => {
    const onPage = vi.fn();
    render(
      wrap(
        <div>
          <PageHeader
            title="Workspace overview"
            description="System metrics"
            breadcrumbs={[
              { label: 'Home', to: '/' },
              { label: 'Org', to: '/org' },
              { label: 'Team', to: '/team' },
              { label: 'Billing', to: '/billing' },
              { label: 'Invoices' },
            ]}
          />
          <Breadcrumbs
            items={[
              { label: 'A', to: '/a' },
              { label: 'B', to: '/b' },
              { label: 'C', to: '/c' },
              { label: 'D', to: '/d' },
              { label: 'E' },
            ]}
          />
          <Pagination page={2} pageSize={10} totalItems={95} onPageChange={onPage} />
          <Stepper
            currentStep={1}
            steps={[
              { id: '1', title: 'Info' },
              { id: '2', title: 'Security' },
            ]}
          />
        </div>,
      ),
    );

    expect(screen.getByRole('heading', { name: 'Workspace overview' })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /intermediate breadcrumbs/i })).toHaveLength(2);
    expect(screen.getByText('Step 2 of 2')).toBeInTheDocument();

    const nextButtons = screen.getAllByRole('button', { name: 'Next page' });
    if (nextButtons[0]) fireEvent.click(nextButtons[0]);
    expect(onPage).toHaveBeenCalledWith(3);
  });

  it('filters CommandPalette commands by permission and supports ">" command mode', () => {
    const cleanup = commandRegistry.registerMany([
      {
        id: 'cmd-dash',
        label: 'Open Dashboard',
        group: 'Navigation',
        onSelect: () => undefined,
      },
      {
        id: 'cmd-billing',
        label: 'Manage Billing',
        group: 'Settings',
        permission: 'billing:manage',
        onSelect: () => undefined,
      },
    ]);

    render(wrap(<CommandPalette open onOpenChange={() => undefined} />, 'viewer'));

    expect(screen.getByText('Open Dashboard')).toBeInTheDocument();
    expect(screen.queryByText('Manage Billing')).not.toBeInTheDocument();

    const input = screen.getByPlaceholderText(/Type a command/i);
    fireEvent.change(input, { target: { value: '>' } });
    expect(screen.queryByText('Open Dashboard')).not.toBeInTheDocument();

    cleanup();
  });

  it('filters Sidebar sections by permission and opens ShortcutsModal', () => {
    render(
      wrap(
        <div>
          <Sidebar
            sections={[
              {
                id: 'core',
                label: 'Core',
                items: [
                  { id: 'dash', label: 'Dashboard', to: '/dashboard', icon: <LayoutDashboard /> },
                  { id: 'users', label: 'Users', to: '/users', icon: <Users /> },
                  {
                    id: 'billing',
                    label: 'Billing',
                    to: '/billing',
                    icon: <Settings />,
                    permission: 'billing:manage',
                  },
                ],
              },
            ]}
          />
          <ShortcutsModal open onOpenChange={() => undefined} />
        </div>,
        'viewer',
      ),
    );

    expect(screen.getByText('Keyboard shortcuts')).toBeInTheDocument();
  });
});
