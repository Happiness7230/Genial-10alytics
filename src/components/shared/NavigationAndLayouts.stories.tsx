import type { Meta, StoryObj } from '@storybook/react';
import { Home, Settings, Users } from 'lucide-react';
import { useState } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '@/app/providers/AuthProvider';
import { MotionProvider } from '@/app/providers/MotionProvider';
import { QueryProvider } from '@/app/providers/QueryProvider';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { PageHeader } from '@/components/shared/PageHeader';
import {
  Breadcrumbs,
  Button,
  Pagination,
  Stepper,
  TableOfContents,
  TooltipProvider,
} from '@/components/ui';

const meta: Meta<typeof PageHeader> = {
  title: 'Navigation/Chrome & Wayfinding',
  component: PageHeader,
  decorators: [
    (Story) => (
      <MemoryRouter>
        <QueryProvider>
          <AuthProvider>
            <ThemeProvider>
              <MotionProvider>
                <TooltipProvider>
                  <div className="max-w-4xl space-y-6 p-6">
                    <Story />
                  </div>
                </TooltipProvider>
              </MotionProvider>
            </ThemeProvider>
          </AuthProvider>
        </QueryProvider>
      </MemoryRouter>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof PageHeader>;

function NavigationDemo() {
  const [page, setPage] = useState(2);
  const [step, setStep] = useState(1);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Team members"
        description="Manage workspace access, roles, and active invitations."
        breadcrumbs={[
          { label: 'Workspace', to: '/dashboard' },
          { label: 'Settings', to: '/settings' },
          { label: 'Security', to: '/settings/security' },
          { label: 'Access Control', to: '/settings/access' },
          { label: 'Members' },
        ]}
        primaryAction={{ label: 'Invite member', onClick: () => undefined }}
        secondaryActions={[{ id: 'export', label: 'Export audit', onClick: () => undefined }]}
      />

      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Projects', to: '/projects' },
          { label: 'Genial', to: '/projects/genial' },
          { label: 'Tokens' },
        ]}
      />

      <Stepper
        currentStep={step}
        onStepClick={setStep}
        steps={[
          { id: '1', title: 'Workspace', description: 'Basic info' },
          { id: '2', title: 'Permissions', description: 'Role matrix' },
          { id: '3', title: 'Review', description: 'Confirm & create' },
        ]}
      />
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="secondary"
          onClick={() => {
            setStep(Math.max(0, step - 1));
          }}
        >
          Previous step
        </Button>
        <Button
          size="sm"
          onClick={() => {
            setStep(Math.min(2, step + 1));
          }}
        >
          Next step
        </Button>
      </div>

      <Pagination page={page} pageSize={10} totalItems={140} onPageChange={setPage} />

      <TableOfContents
        headings={[
          { id: 'tokens', label: 'Design tokens' },
          { id: 'motion', label: 'Motion rules', level: 3 },
          { id: 'security', label: 'Security headers' },
        ]}
      />

      <div className="flex gap-3 text-xs text-text-3">
        <Home className="h-4 w-4" />
        <Users className="h-4 w-4" />
        <Settings className="h-4 w-4" />
      </div>
    </div>
  );
}

export const Showcase: Story = {
  render: () => <NavigationDemo />,
};
