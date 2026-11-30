import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query-keys';
import { compassApi } from '../api/compassApi';

export function useCompassNumbers() {
  return useQuery({
    queryKey: queryKeys.compass.numbers(),
    queryFn: ({ signal }) => compassApi.numbers(signal),
    staleTime: 5 * 60 * 1000,
  });
}

export function useShockRecoveryData() {
  return useQuery({
    queryKey: queryKeys.compass.shockRecovery(),
    queryFn: ({ signal }) => compassApi.shockRecovery(signal),
    staleTime: 5 * 60 * 1000,
  });
}

export function useCountryIcuData() {
  return useQuery({
    queryKey: queryKeys.compass.countryIcu(),
    queryFn: ({ signal }) => compassApi.countryIcu(signal),
    staleTime: 5 * 60 * 1000,
  });
}

export function useUkVsEuElectiveData() {
  return useQuery({
    queryKey: queryKeys.compass.ukVsEuElective(),
    queryFn: ({ signal }) => compassApi.ukVsEuElective(signal),
    staleTime: 5 * 60 * 1000,
  });
}

export function useNordicsRecoveryData() {
  return useQuery({
    queryKey: queryKeys.compass.nordicsRecovery(),
    queryFn: ({ signal }) => compassApi.nordicsRecovery(signal),
    staleTime: 5 * 60 * 1000,
  });
}

export function useRespiratoryIllnessData() {
  return useQuery({
    queryKey: queryKeys.compass.respiratory(),
    queryFn: ({ signal }) => compassApi.respiratory(signal),
    staleTime: 5 * 60 * 1000,
  });
}

export function useWorkforceScatterData() {
  return useQuery({
    queryKey: queryKeys.compass.workforceScatter(),
    queryFn: ({ signal }) => compassApi.workforceScatter(signal),
    staleTime: 5 * 60 * 1000,
  });
}

export function useBurnoutTrendData() {
  return useQuery({
    queryKey: queryKeys.compass.burnoutTrend(),
    queryFn: ({ signal }) => compassApi.burnoutTrend(signal),
    staleTime: 5 * 60 * 1000,
  });
}

export function useWasteRiskData() {
  return useQuery({
    queryKey: queryKeys.compass.wasteRisk(),
    queryFn: ({ signal }) => compassApi.wasteRisk(signal),
    staleTime: 5 * 60 * 1000,
  });
}

export function useSpendingUkVsEuData() {
  return useQuery({
    queryKey: queryKeys.compass.spendingUkVsEu(),
    queryFn: ({ signal }) => compassApi.spendingUkVsEu(signal),
    staleTime: 5 * 60 * 1000,
  });
}

export function useCancerTrendsData() {
  return useQuery({
    queryKey: queryKeys.compass.cancerTrends(),
    queryFn: ({ signal }) => compassApi.cancerTrends(signal),
    staleTime: 5 * 60 * 1000,
  });
}

export function useElectiveTopMoversData() {
  return useQuery({
    queryKey: queryKeys.compass.electiveTopMovers(),
    queryFn: ({ signal }) => compassApi.electiveTopMovers(signal),
    staleTime: 5 * 60 * 1000,
  });
}
