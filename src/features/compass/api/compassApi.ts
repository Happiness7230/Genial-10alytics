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

export const compassApi = {
  numbers(signal?: AbortSignal): Promise<HeadlineNumbers> {
    return apiRequest<HeadlineNumbers>('/compass/numbers', {
      schema: headlineNumbersSchema,
      ...(signal ? { signal } : {}),
    });
  },
  shockRecovery(signal?: AbortSignal): Promise<ShockRecoveryData> {
    return apiRequest<ShockRecoveryData>('/compass/shock-recovery', {
      schema: shockRecoverySchema,
      ...(signal ? { signal } : {}),
    });
  },
  countryIcu(signal?: AbortSignal): Promise<CountryComparisonIcuData> {
    return apiRequest<CountryComparisonIcuData>('/compass/country-icu', {
      schema: countryComparisonIcuSchema,
      ...(signal ? { signal } : {}),
    });
  },
  ukVsEuElective(signal?: AbortSignal): Promise<UkVsEuElectiveData> {
    return apiRequest<UkVsEuElectiveData>('/compass/uk-vs-eu-elective', {
      schema: ukVsEuElectiveSchema,
      ...(signal ? { signal } : {}),
    });
  },
  nordicsRecovery(signal?: AbortSignal): Promise<NordicsRecoveryData> {
    return apiRequest<NordicsRecoveryData>('/compass/nordics-recovery', {
      schema: nordicsRecoverySchema,
      ...(signal ? { signal } : {}),
    });
  },
  respiratory(signal?: AbortSignal): Promise<RespiratoryIllnessData> {
    return apiRequest<RespiratoryIllnessData>('/compass/respiratory-illness', {
      schema: respiratoryIllnessSchema,
      ...(signal ? { signal } : {}),
    });
  },
  workforceScatter(signal?: AbortSignal): Promise<WorkforceScatterData> {
    return apiRequest<WorkforceScatterData>('/compass/workforce-scatter', {
      schema: workforceScatterSchema,
      ...(signal ? { signal } : {}),
    });
  },
  burnoutTrend(signal?: AbortSignal): Promise<BurnoutTrendData> {
    return apiRequest<BurnoutTrendData>('/compass/burnout-trend', {
      schema: burnoutTrendSchema,
      ...(signal ? { signal } : {}),
    });
  },
  wasteRisk(signal?: AbortSignal): Promise<WasteRiskIndexData> {
    return apiRequest<WasteRiskIndexData>('/waste-risk', {
      schema: wasteRiskIndexSchema,
      ...(signal ? { signal } : {}),
    });
  },
  spendingUkVsEu(signal?: AbortSignal): Promise<SpendingUkVsEuData> {
    return apiRequest<SpendingUkVsEuData>('/compass/spending-uk-vs-eu', {
      schema: spendingUkVsEuSchema,
      ...(signal ? { signal } : {}),
    });
  },
  cancerTrends(signal?: AbortSignal): Promise<CancerTrendsData> {
    return apiRequest<CancerTrendsData>('/compass/cancer-trends', {
      schema: cancerTrendsSchema,
      ...(signal ? { signal } : {}),
    });
  },
  electiveTopMovers(signal?: AbortSignal): Promise<ElectiveTopMoversData> {
    return apiRequest<ElectiveTopMoversData>('/compass/elective-top-movers', {
      schema: electiveTopMoversSchema,
      ...(signal ? { signal } : {}),
    });
  },
};
