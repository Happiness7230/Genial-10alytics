import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { isApiError } from '@/lib/http';
import { notify } from '@/lib/toast';

function shouldRetryRequest(failureCount: number, error: unknown): boolean {
  if (failureCount >= 2) return false;
  if (isApiError(error)) {
    // Never retry 4xx client errors; only retry network (status 0) or 5xx
    if (error.status >= 400 && error.status < 500) {
      return false;
    }
    return error.status === 0 || error.status >= 500;
  }
  return true;
}

function retryDelayWithJitter(attemptIndex: number): number {
  const base = Math.min(1000 * 2 ** attemptIndex, 8000);
  const jitter = Math.floor(Math.random() * 250);
  return base + jitter;
}

function notifyGlobalError(error: unknown): void {
  if (isApiError(error)) {
    if (error.status === 401) return; // Handled by single-flight refresh / session expiry
    notify.error(error.message, {
      id: `api-err-${error.code}-${error.status}`,
      ...(error.requestId ? { description: `Request ID: ${error.requestId}` } : {}),
    });
    return;
  }
  notify.error('An unexpected error occurred.', { id: 'api-err-unknown' });
}

export function createAppQueryClient(): QueryClient {
  return new QueryClient({
    queryCache: new QueryCache({
      onError: (error) => {
        notifyGlobalError(error);
      },
    }),
    mutationCache: new MutationCache({
      onError: (error, _vars, _ctx, mutation) => {
        if (!mutation.meta?.skipGlobalErrorToast) {
          notifyGlobalError(error);
        }
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        gcTime: 300_000,
        retry: shouldRetryRequest,
        retryDelay: retryDelayWithJitter,
        refetchOnWindowFocus: true,
      },
      mutations: {
        retry: 0,
      },
    },
  });
}
