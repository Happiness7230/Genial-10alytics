import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { AuthProvider } from '@/app/providers/AuthProvider';
import { I18nProvider } from '@/app/providers/I18nProvider';
import { MotionProvider } from '@/app/providers/MotionProvider';
import { QueryProvider } from '@/app/providers/QueryProvider';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { TooltipProvider } from '@/components/ui';
import { clearAuthSession, createDemoSession, setAuthSession } from '@/lib/auth';
import { setMockLatency } from '@/mocks/mockConfig';
import { server } from '@/mocks/server';
import { EfficiencyLeversPage } from './EfficiencyLeversPage';
import { ShockRecoveryPage } from './ShockRecoveryPage';
import { WorkforceStrainPage } from './WorkforceStrainPage';

function wrap(ui: React.ReactElement) {
  return (
    <MemoryRouter>
      <ThemeProvider>
        <MotionProvider>
          <QueryProvider>
            <AuthProvider defaultDemoSession={false}>
              <I18nProvider initialLocale="en">
                <TooltipProvider>{ui}</TooltipProvider>
              </I18nProvider>
            </AuthProvider>
          </QueryProvider>
        </MotionProvider>
      </ThemeProvider>
    </MemoryRouter>
  );
}

beforeAll(() => {
  server.listen({ onUnhandledRequest: 'error' });
});

beforeEach(() => {
  setMockLatency(0);
  setAuthSession(createDemoSession('owner'));
});

afterEach(() => {
  server.resetHandlers();
  setMockLatency(120);
  clearAuthSession({ broadcast: false });
});

afterAll(() => {
  server.close();
});

describe('Capacity Compass 3-Screen Board Dashboard', () => {
  it('renders Screen 1 Shock & Recovery with exact PRD numbers, phase filters, and data table toggle', async () => {
    render(wrap(<ShockRecoveryPage />));

    expect(screen.getByRole('heading', { name: 'Shock & Recovery' })).toBeInTheDocument();
    expect(await screen.findByText('91.6%')).toBeInTheDocument();
    expect(screen.getByText('67.5%')).toBeInTheDocument();
    expect(screen.getByText('10.48%')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('radio', { name: 'Acute (20 Q2–21 Q3)' }));
    await waitFor(() => {
      expect(screen.getByText('Showing 6 quarters')).toBeInTheDocument();
    });

    const dataToggleButtons = screen.getAllByRole('button', { name: 'Data' });
    if (dataToggleButtons[0]) fireEvent.click(dataToggleButtons[0]);
    expect(await screen.findByText('2021 Q1')).toBeInTheDocument();
  }, 15_000);

  it('renders Screen 2 Workforce Strain with 0.58 correlation, 74.1 peak, and scatter filter', async () => {
    render(wrap(<WorkforceStrainPage />));

    expect(screen.getByRole('heading', { name: 'Workforce Strain' })).toBeInTheDocument();
    expect(await screen.findByText('0.58')).toBeInTheDocument();
    expect(screen.getByText('74.1')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText(/1,484 matching observations/i)).toBeInTheDocument();
    });
  }, 15_000);

  it('renders Screen 3 Efficiency Levers with 7.74 South Korea waste index, UK/EU spend gap, and glossary tooltips', async () => {
    render(wrap(<EfficiencyLeversPage />));

    expect(screen.getByRole('heading', { name: 'Efficiency Levers' })).toBeInTheDocument();
    expect(await screen.findByText('7.74')).toBeInTheDocument();
    expect(screen.getByText('$4,758 vs $5,544')).toBeInTheDocument();

    expect(
      screen.getAllByTitle(/Z-Score \(Waste-Risk Index\): A statistical way to compare/i).length,
    ).toBeGreaterThanOrEqual(2);

    const dataButtons = screen.getAllByRole('button', { name: 'Data' });
    if (dataButtons[0]) fireEvent.click(dataButtons[0]);
    expect(await screen.findByText('South Korea')).toBeInTheDocument();
    expect(screen.getByText('Switzerland')).toBeInTheDocument();
  }, 15_000);
});
