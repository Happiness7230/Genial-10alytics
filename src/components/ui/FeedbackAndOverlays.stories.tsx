import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { MotionProvider } from '@/app/providers/MotionProvider';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { UpgradePrompt } from '@/components/shared/StatusBanners';
import {
  Alert,
  Banner,
  Button,
  ConfirmProvider,
  Dialog,
  Drawer,
  Toaster,
  TooltipProvider,
  WhatsNewModal,
} from '@/components/ui';
import { useConfirm } from '@/hooks/useConfirm';
import { notify } from '@/lib/toast';

const meta: Meta<typeof Alert> = {
  title: 'Feedback/Alerts, Toasts & Overlays',
  component: Alert,
  decorators: [
    (Story) => (
      <ThemeProvider>
        <MotionProvider>
          <TooltipProvider>
            <ConfirmProvider>
              <Toaster />
              <div className="max-w-2xl space-y-4 p-6">
                <Story />
              </div>
            </ConfirmProvider>
          </TooltipProvider>
        </MotionProvider>
      </ThemeProvider>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Alert>;

function FeedbackDemo() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [whatsNewOpen, setWhatsNewOpen] = useState(false);
  const confirm = useConfirm();

  return (
    <div className="space-y-4">
      <Banner
        tone="brand"
        sticky={false}
        message="Genial 1.0 design system is ready for review."
        action={{
          label: "What's new",
          onClick: () => {
            setWhatsNewOpen(true);
          },
        }}
      />

      <Alert
        tone="info"
        title="Rotation scheduled"
        description="Your webhook signing key will rotate in 24 hours."
        action={{ label: 'Review keys', onClick: () => undefined }}
      />

      <UpgradePrompt onUpgrade={() => undefined} />

      <div className="flex flex-wrap gap-2">
        <Button
          onClick={() => {
            setDialogOpen(true);
          }}
        >
          Open dialog
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            setDrawerOpen(true);
          }}
        >
          Open drawer
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            notify.undo('Project archived', () => undefined);
          }}
        >
          Trigger undo toast
        </Button>
        <Button
          variant="destructive"
          onClick={() => {
            void confirm({
              title: 'Delete workspace',
              description: 'This permanently deletes all data and API keys.',
              tone: 'danger',
              confirmLabel: 'Delete workspace',
              confirmText: 'DELETE',
            });
          }}
        >
          Confirm delete
        </Button>
      </div>

      <Dialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="Create project"
        description="Projects isolate API keys, webhooks, and member permissions."
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setDialogOpen(false);
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                setDialogOpen(false);
              }}
            >
              Create project
            </Button>
          </>
        }
      >
        <p className="text-sm text-text-2">Dialog body with sticky footer and scroll edge shadows.</p>
      </Dialog>

      <Drawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        title="Audit event details"
        description="Immutable workspace log entry."
      >
        <p className="text-sm text-text-2">Drawer content.</p>
      </Drawer>

      <WhatsNewModal
        open={whatsNewOpen}
        onOpenChange={setWhatsNewOpen}
        entries={[
          {
            id: '1',
            date: '2026-11-27',
            tag: 'Security',
            title: 'Trusted Types + Strict CSP',
            description: 'Enforced script nonces and DOMPurify allowlists across all views.',
          },
        ]}
      />
    </div>
  );
}

export const Showcase: Story = {
  render: () => <FeedbackDemo />,
};
