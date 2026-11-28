import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { I18nProvider } from '@/app/providers/I18nProvider';
import { MotionProvider } from '@/app/providers/MotionProvider';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { TooltipProvider } from '@/components/ui';
import { DesignSystemPage } from './DesignSystemPage';

function wrap(ui: React.ReactElement) {
  return (
    <MemoryRouter>
      <ThemeProvider>
        <MotionProvider>
          <I18nProvider initialLocale="en">
            <TooltipProvider>{ui}</TooltipProvider>
          </I18nProvider>
        </MotionProvider>
      </ThemeProvider>
    </MemoryRouter>
  );
}

afterEach(() => {
  document.documentElement.dir = 'ltr';
  document.documentElement.lang = 'en';
});

describe('Phase 11 Design System Showcase (/design-system)', () => {
  it('renders foundations, component sections, and live theme/density/RTL controls', () => {
    render(wrap(<DesignSystemPage />));

    expect(screen.getByRole('heading', { name: 'Genial Design System' })).toBeInTheDocument();
    expect(screen.getByText(/Foundations & OKLCH Color Scale/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Contrast/i).length).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getByRole('radio', { name: 'AR' }));
    expect(document.documentElement.dir).toBe('rtl');
    expect(document.documentElement.lang).toBe('ar');

    fireEvent.click(screen.getByRole('radio', { name: 'Foundations' }));
    expect(screen.queryByRole('heading', { name: /Actions & Specialized Inputs/i })).not.toBeInTheDocument();
  }, 15_000);
});
