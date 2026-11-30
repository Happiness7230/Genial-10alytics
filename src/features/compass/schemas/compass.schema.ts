import { z } from 'zod';

export const headlineNumbersSchema = z.object({
  '09_waste_risk': z.object({
    top_country: z.string(),
    top_index: z.number(),
    top_10_countries: z.array(z.string()),
  }),
  '02_shock_recovery': z.object({
    uk_icu_peak_val: z.number(),
    uk_icu_peak_quarter: z.string(),
    uk_ed_trough_val: z.number(),
    uk_ed_trough_quarter: z.string(),
    biggest_shock_country: z.string(),
    biggest_shock_change: z.number(),
  }),
  '05_workforce': z.object({
    vacancy_burnout_corr: z.number(),
    uk_peak_burnout_year: z.number(),
    uk_peak_burnout_val: z.number(),
  }),
  '03_elective': z.object({
    global_wait_2019: z.number(),
    global_wait_2021: z.number(),
    global_change: z.number(),
    countries_increased_4_to_8_weeks: z.number(),
    top_mover_country: z.string(),
    top_mover_change: z.number(),
  }),
  '04_spending': z.object({
    uk_avg_spend: z.number(),
    eu_avg_spend: z.number(),
    gap: z.number(),
  }),
  '02_respiratory': z.object({
    baseline_pct: z.number(),
    returned_quarter: z.string(),
    returned_val: z.number(),
  }),
});

export type HeadlineNumbers = z.infer<typeof headlineNumbersSchema>;

export const shockRecoverySchema = z.object({
  synthetic: z.boolean(),
  country: z.string(),
  series: z.array(
    z.object({
      year_quarter: z.string(),
      icu_occupancy_pct: z.number(),
      ed_4hr_pct: z.number(),
      pandemic_phase: z.string(),
    }),
  ),
});
export type ShockRecoveryData = z.infer<typeof shockRecoverySchema>;

export const countryComparisonIcuSchema = z.object({
  synthetic: z.boolean(),
  metric: z.string(),
  rows: z.array(
    z.object({
      iso3: z.string(),
      country_name: z.string(),
      acute_val: z.number(),
      pre_val: z.number(),
      change: z.number(),
    }),
  ),
});
export type CountryComparisonIcuData = z.infer<typeof countryComparisonIcuSchema>;

export const ukVsEuElectiveSchema = z.object({
  synthetic: z.boolean(),
  metric: z.string(),
  rows: z.array(
    z.object({
      year: z.number(),
      uk_waits: z.number(),
      eu_avg_waits: z.number(),
    }),
  ),
});
export type UkVsEuElectiveData = z.infer<typeof ukVsEuElectiveSchema>;

export const nordicsRecoverySchema = z.object({
  synthetic: z.boolean(),
  metric: z.string(),
  series: z.array(
    z.object({
      year_quarter: z.string(),
      country_name: z.string(),
      elective_wait_weeks: z.number(),
    }),
  ),
});
export type NordicsRecoveryData = z.infer<typeof nordicsRecoverySchema>;

export const respiratoryIllnessSchema = z.object({
  synthetic: z.boolean(),
  country: z.string(),
  baseline: z.number(),
  series: z.array(
    z.object({
      year_quarter: z.string(),
      respiratory_illness_pct: z.number(),
      pandemic_phase: z.string(),
    }),
  ),
});
export type RespiratoryIllnessData = z.infer<typeof respiratoryIllnessSchema>;

export const workforceScatterSchema = z.object({
  synthetic: z.boolean(),
  correlation: z.number(),
  points: z.array(
    z.object({
      country: z.string(),
      survey_year: z.number(),
      vacancy_rate_pct: z.number(),
      burnout_index: z.number(),
      income_group: z.string(),
    }),
  ),
});
export type WorkforceScatterData = z.infer<typeof workforceScatterSchema>;

export const burnoutTrendSchema = z.object({
  synthetic: z.boolean(),
  series: z.array(
    z.object({
      survey_year: z.number(),
      group_name: z.string(),
      avg_burnout: z.number(),
    }),
  ),
});
export type BurnoutTrendData = z.infer<typeof burnoutTrendSchema>;

export const wasteRiskIndexSchema = z.object({
  synthetic: z.boolean(),
  description: z.string(),
  ranking: z.array(
    z.object({
      country_name: z.string(),
      income_group: z.string(),
      waste_risk_index: z.number(),
    }),
  ),
});
export type WasteRiskIndexData = z.infer<typeof wasteRiskIndexSchema>;

export const spendingUkVsEuSchema = z.object({
  synthetic: z.boolean(),
  metric: z.string(),
  rows: z.array(
    z.object({
      year: z.number(),
      uk_spend: z.number(),
      eu_spend: z.number(),
    }),
  ),
});
export type SpendingUkVsEuData = z.infer<typeof spendingUkVsEuSchema>;

export const cancerTrendsSchema = z.object({
  synthetic: z.boolean(),
  metric: z.string(),
  series: z.array(
    z.object({
      year: z.number(),
      income_group: z.string(),
      avg_incidence: z.number(),
    }),
  ),
});
export type CancerTrendsData = z.infer<typeof cancerTrendsSchema>;

export const electiveTopMoversSchema = z.object({
  synthetic: z.boolean(),
  metric: z.string(),
  rows: z.array(
    z.object({
      iso3: z.string(),
      country_name: z.string(),
      wait_2019: z.number(),
      wait_2021: z.number(),
      change: z.number(),
    }),
  ),
});
export type ElectiveTopMoversData = z.infer<typeof electiveTopMoversSchema>;

/**
 * Exact Section 4 glossary definitions for chart/stat tooltips.
 */
export const COMPASS_GLOSSARY = {
  icuOccupancy: {
    term: 'ICU Occupancy (%)',
    definition:
      'The percentage of intensive care unit beds currently filled by patients. High percentages mean the hospital is under severe strain and has no spare capacity.',
  },
  ed4Hour: {
    term: 'ED 4-Hour Performance (%)',
    definition:
      'The percentage of patients who are admitted, transferred, or discharged from the Emergency Department within 4 hours. A lower number means the hospital is struggling (e.g., 67.5% means a third of patients waited over 4 hours).',
  },
  electiveWait: {
    term: 'Elective Wait Time (Weeks)',
    definition:
      'The median number of weeks a patient waits for planned (non-emergency) hospital treatment, like a hip replacement or cataract surgery.',
  },
  vacancyRate: {
    term: 'Vacancy Rate (%)',
    definition:
      'The percentage of funded clinical jobs (doctors, nurses) that are currently empty.',
  },
  burnoutIndex: {
    term: 'Burnout Index (0-100)',
    definition:
      'A survey score from staff measuring severe exhaustion and stress. 0 is none, 100 is severe.',
  },
  zScore: {
    term: 'Z-Score (Waste-Risk Index)',
    definition:
      'A statistical way to compare a country to the average. A positive z-score means they are above average (e.g., higher waste risk), and a negative score means they are below average.',
  },
  acutePhase: {
    term: 'Acute Pandemic Phase',
    definition:
      'The specific timeframe (2020 Q2 to 2021 Q3) when the pandemic shock was at its absolute worst. We compare this phase to the "Pre-Pandemic" phase to measure the shock.',
  },
} as const;
