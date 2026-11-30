import type { ZodType, ZodTypeDef } from 'zod';
import { apiRequest } from '@/lib/http';
import {
  burnoutTrendSchema,
  cancerTrendsSchema,
  countryComparisonIcuSchema,
  electiveTopMoversSchema,
  headlineNumbersSchema,
  nordicsRecoverySchema,
  respiratoryIllnessSchema,
  shockRecoverySchema,
  spendingUkVsEuSchema,
  ukVsEuElectiveSchema,
  wasteRiskIndexSchema,
  workforceScatterSchema,
  type BurnoutTrendData,
  type CancerTrendsData,
  type CountryComparisonIcuData,
  type ElectiveTopMoversData,
  type HeadlineNumbers,
  type NordicsRecoveryData,
  type RespiratoryIllnessData,
  type ShockRecoveryData,
  type SpendingUkVsEuData,
  type UkVsEuElectiveData,
  type WasteRiskIndexData,
  type WorkforceScatterData,
} from '../schemas/compass.schema';

async function fetchCompassResource<TOutput>(
  path: string,
  schema: ZodType<TOutput, ZodTypeDef, unknown>,
  loadFallback: () => Promise<{ default: unknown }>,
  signal?: AbortSignal | undefined,
): Promise<TOutput> {
  try {
    return await apiRequest<TOutput>(path, {
      schema,
      ...(signal ? { signal } : {}),
    });
  } catch (error) {
    if (signal?.aborted || import.meta.env.DEV) {
      throw error;
    }
    const mod = await loadFallback();
    return schema.parse(mod.default);
  }
}

export const compassApi = {
  numbers(signal?: AbortSignal): Promise<HeadlineNumbers> {
    return fetchCompassResource(
      '/compass/numbers',
      headlineNumbersSchema,
      () => import('@exports/numbers.json'),
      signal,
    );
  },
  shockRecovery(signal?: AbortSignal): Promise<ShockRecoveryData> {
    return fetchCompassResource(
      '/compass/shock-recovery',
      shockRecoverySchema,
      () => import('@backend/mocks/shock-recovery-GBR.json'),
      signal,
    );
  },
  countryIcu(signal?: AbortSignal): Promise<CountryComparisonIcuData> {
    return fetchCompassResource(
      '/compass/country-icu',
      countryComparisonIcuSchema,
      () => import('@backend/mocks/country-comparison-icu.json'),
      signal,
    );
  },
  ukVsEuElective(signal?: AbortSignal): Promise<UkVsEuElectiveData> {
    return fetchCompassResource(
      '/compass/uk-vs-eu-elective',
      ukVsEuElectiveSchema,
      () => import('@backend/mocks/uk-vs-eu-elective.json'),
      signal,
    );
  },
  nordicsRecovery(signal?: AbortSignal): Promise<NordicsRecoveryData> {
    return fetchCompassResource(
      '/compass/nordics-recovery',
      nordicsRecoverySchema,
      () => import('@backend/mocks/nordics-recovery.json'),
      signal,
    );
  },
  respiratory(signal?: AbortSignal): Promise<RespiratoryIllnessData> {
    return fetchCompassResource(
      '/compass/respiratory-illness',
      respiratoryIllnessSchema,
      () => import('@backend/mocks/respiratory-illness.json'),
      signal,
    );
  },
  workforceScatter(signal?: AbortSignal): Promise<WorkforceScatterData> {
    return fetchCompassResource(
      '/compass/workforce-scatter',
      workforceScatterSchema,
      () => import('@backend/mocks/workforce-scatter.json'),
      signal,
    );
  },
  burnoutTrend(signal?: AbortSignal): Promise<BurnoutTrendData> {
    return fetchCompassResource(
      '/compass/burnout-trend',
      burnoutTrendSchema,
      () => import('@backend/mocks/burnout-trend.json'),
      signal,
    );
  },
  wasteRisk(signal?: AbortSignal): Promise<WasteRiskIndexData> {
    return fetchCompassResource(
      '/waste-risk',
      wasteRiskIndexSchema,
      () => import('@backend/mocks/waste-risk-index.json'),
      signal,
    );
  },
  spendingUkVsEu(signal?: AbortSignal): Promise<SpendingUkVsEuData> {
    return fetchCompassResource(
      '/compass/spending-uk-vs-eu',
      spendingUkVsEuSchema,
      () => import('@backend/mocks/spending-uk-vs-eu.json'),
      signal,
    );
  },
  cancerTrends(signal?: AbortSignal): Promise<CancerTrendsData> {
    return fetchCompassResource(
      '/compass/cancer-trends',
      cancerTrendsSchema,
      () => import('@backend/mocks/cancer-trends.json'),
      signal,
    );
  },
  electiveTopMovers(signal?: AbortSignal): Promise<ElectiveTopMoversData> {
    return fetchCompassResource(
      '/compass/elective-top-movers',
      electiveTopMoversSchema,
      () => import('@backend/mocks/elective-top-movers.json'),
      signal,
    );
  },
};
