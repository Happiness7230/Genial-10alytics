import { describe, expect, it } from 'vitest';
import type { CompassScreenContext } from '../store/copilotStore';
import { generateCopilotResponse } from './groundedCopilotEngine';
import { calculateImpactSimulation } from './impactSimulator';

const SAMPLE_CONTEXT: CompassScreenContext = {
  screenId: 'efficiency-levers',
  screenTitle: 'Efficiency Levers',
  boardQuestion: 'Board Question 3: How do we serve more patients without creating massive waste?',
  activeFilters: { incomeGroup: 'all', topLimit: '10' },
  kpis: [
    { label: 'Top Waste-Risk Index', value: '7.74', source: 'numbers.json (09_waste_risk)' },
    { label: 'UK vs EU Per-Capita Spend', value: '-$786', source: 'numbers.json (04_spending)' },
    { label: 'High-Income Waste Share', value: '90%', source: 'waste-risk-index.json' },
    { label: 'Steepest Elective Surge', value: '+22.5w', source: 'numbers.json (03_elective)' },
  ],
  metricsSummary: {
    filtered_ranked_countries: 10,
    top_waste_country: 'South Korea',
    top_waste_index: 7.74,
    uk_avg_spend: 4758,
    eu_avg_spend: 5544,
    spend_gap: -786,
    top_mover_country: 'France',
    top_mover_change: 22.5,
  },
  sampleRows: [{ country_name: 'South Korea', income_group: 'High income', waste_risk_index: 7.74 }],
  simulator: calculateImpactSimulation(10, 15),
};

describe('groundedCopilotEngine', () => {
  it('generates a cited 30-60-90 day memo using active screen & simulator metrics', () => {
    const res = generateCopilotResponse('Generate 30-60-90 Day Board Memo', SAMPLE_CONTEXT);
    expect(res.mode).toBe('memo');
    expect(res.sections).toHaveLength(3);
    expect(res.summary).toContain('South Korea');
    expect(res.summary).toContain('7.74');
    expect(res.citations.length).toBeGreaterThanOrEqual(4);
  });

  it('answers the £5M prioritization prompt with strict data citations', () => {
    const res = generateCopilotResponse('Where should we spend £5M first?', SAMPLE_CONTEXT);
    expect(res.mode).toBe('allocation');
    expect(res.title).toContain('£5.0M');
    expect(res.sections[0]?.heading).toContain('£2.25M');
    expect(res.citations.some((c) => c.id === 'X1')).toBe(true);
  });

  it('refuses to hallucinate on out-of-scope queries', () => {
    const res = generateCopilotResponse('What is the stock price of Acme Pharma?', SAMPLE_CONTEXT);
    expect(res.mode).toBe('out-of-scope');
    expect(res.groundingNote).toContain('Zero-hallucination');
  });

  it('computes positive modeled savings in What-If simulator', () => {
    const sim = calculateImpactSimulation(10, 15);
    expect(sim.bedDaysFreed).toBeGreaterThan(30000);
    expect(sim.procurementSavedUsd).toBeGreaterThan(15000000);
    expect(sim.co2AvoidedTonnes).toBeGreaterThan(600);
  });
});
