import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import '@/styles/tokens.css';
import '@/styles/globals.css';
import type { Preview } from '@storybook/react';
import { MemoryRouter } from 'react-router-dom';
import { I18nProvider } from '@/app/providers/I18nProvider';
import { MotionProvider } from '@/app/providers/MotionProvider';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { Toaster, TooltipProvider } from '@/components/ui';

const preview: Preview = {
  parameters: {
    controls: { expanded: true },
    layout: 'padded',
  },
  decorators: [
    (Story) => (
      <MemoryRouter>
        <ThemeProvider>
          <MotionProvider>
            <I18nProvider initialLocale="en">
              <TooltipProvider>
                <div className="bg-bg text-text antialiased">
                  <Story />
                </div>
                <Toaster />
              </TooltipProvider>
            </I18nProvider>
          </MotionProvider>
        </ThemeProvider>
      </MemoryRouter>
    ),
  ],
};

export default preview;
