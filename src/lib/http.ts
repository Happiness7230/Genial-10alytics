import ky, { HTTPError, TimeoutError, type Options as KyOptions } from 'ky';
import type { ZodType, ZodTypeDef } from 'zod';
import {
  clearAuthSession,
  getAccessToken,
  getAuthSession,
  getCsrfToken,
  setAuthSession,
} from '@/lib/auth';
import { getEnv } from '@/lib/env';

export interface ApiErrorShape {
  status: number;
  code: string;
  message: string;
  fieldErrors?: Record<string, string> | undefined;
  requestId?: string | undefined;
}

export class ApiError extends Error implements ApiErrorShape {
  readonly status: number;
  readonly code: string;
  readonly fieldErrors?: Record<string, string> | undefined;
  readonly requestId?: string | undefined;

  constructor(shape: ApiErrorShape) {
    super(shape.message);
    this.name = 'ApiError';
    this.status = shape.status;
    this.code = shape.code;
    this.fieldErrors = shape.fieldErrors;
    this.requestId = shape.requestId;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

const DEFAULT_MAX_RESPONSE_BYTES = 5 * 1024 * 1024;
const MUTATION_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function isAllowlistedOrigin(targetUrl: string): boolean {
  const env = getEnv();
  const baseOrigin = new URL(env.VITE_API_BASE_URL).origin;
  const allowlist = new Set<string>([baseOrigin, ...env.VITE_ALLOWED_ORIGINS]);
  if (typeof window !== 'undefined') {
    allowlist.add(window.location.origin);
  }
  const resolved = new URL(targetUrl, env.VITE_API_BASE_URL);
  return allowlist.has(resolved.origin);
}

let refreshPromise: Promise<string | null> | null = null;

/**
 * Single-flight 401 refresh coordinator. Concurrent 401s share one refresh request.
 */
export async function refreshAccessTokenSingleFlight(): Promise<string | null> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    try {
      const env = getEnv();
      const response = await fetch(`${env.VITE_API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': getCsrfToken(),
        },
      });

      if (!response.ok) {
        clearAuthSession();
        return null;
      }

      const payload = (await response.json()) as {
        accessToken?: string;
        expiresInSeconds?: number;
        user?: unknown;
      };

      if (!payload.accessToken) {
        clearAuthSession();
        return null;
      }

      const existing = getAuthSession();
      if (existing) {
        setAuthSession({
          accessToken: payload.accessToken,
          expiresAtMs: Date.now() + (payload.expiresInSeconds ?? 900) * 1000,
          user: existing.user,
        });
      }
      return payload.accessToken;
    } catch {
      clearAuthSession();
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export async function normalizeHttpError(error: unknown): Promise<ApiError> {
  if (error instanceof ApiError) return error;

  if (error instanceof TimeoutError) {
    return new ApiError({
      status: 408,
      code: 'REQUEST_TIMEOUT',
      message: 'The request timed out. Please try again.',
    });
  }

  if (error instanceof HTTPError) {
    const { response } = error;
    const requestId = response.headers.get('x-request-id') ?? undefined;
    try {
      const contentType = response.headers.get('content-type') ?? '';
      if (contentType.includes('application/json')) {
        const body: {
          code?: string;
          message?: string;
          fieldErrors?: Record<string, string>;
        } = await response.clone().json();
        return new ApiError({
          status: response.status,
          code: body.code ?? `HTTP_${response.status}`,
          message: body.message ?? (response.statusText || 'Request failed.'),
          fieldErrors: body.fieldErrors,
          requestId,
        });
      }
    } catch {
      // ignore malformed error body
    }

    return new ApiError({
      status: response.status,
      code: `HTTP_${response.status}`,
      message:
        response.status >= 500
          ? 'A server error occurred. Please try again.'
          : response.statusText || 'Request could not be completed.',
      requestId,
    });
  }

  if (error instanceof DOMException && error.name === 'AbortError') {
    return new ApiError({
      status: 0,
      code: 'REQUEST_ABORTED',
      message: 'The request was cancelled.',
    });
  }

  return new ApiError({
    status: 0,
    code: 'NETWORK_ERROR',
    message: 'Unable to reach the server. Check your connection and try again.',
  });
}

function generateIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `idem_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export interface RequestOptions<TOutput> extends Omit<KyOptions, 'parseJson' | 'headers'> {
  headers?: HeadersInit | Record<string, string | undefined> | undefined;
  schema?: ZodType<TOutput, ZodTypeDef, unknown> | undefined;
  maxBytes?: number | undefined;
  idempotentKey?: string | undefined;
  skipAuth?: boolean | undefined;
}

function buildHeaders(input: RequestOptions<unknown>['headers']): Headers {
  const headers = new Headers();
  if (!input) return headers;
  if (input instanceof Headers || Array.isArray(input)) {
    return new Headers(input);
  }
  for (const [k, v] of Object.entries(input)) {
    if (v !== undefined) headers.set(k, v);
  }
  return headers;
}

const rawClient = ky.create({
  timeout: 15_000,
  retry: 0,
  fetch: (input, init) => globalThis.fetch(input, init),
});

export async function apiRequest<TOutput = unknown>(
  path: string,
  options: RequestOptions<TOutput> = {},
): Promise<TOutput> {
  const env = getEnv();
  const fullUrl = path.startsWith('http')
    ? path
    : `${env.VITE_API_BASE_URL.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;

  if (!isAllowlistedOrigin(fullUrl)) {
    throw new ApiError({
      status: 0,
      code: 'DISALLOWED_ORIGIN',
      message: 'Blocked request to a non-allowlisted origin.',
    });
  }

  const method = (options.method ?? 'GET').toUpperCase();
  const maxBytes = options.maxBytes ?? DEFAULT_MAX_RESPONSE_BYTES;

  const execute = async (overrideToken?: string): Promise<Response> => {
    const headers = buildHeaders(options.headers);
    if (!options.skipAuth) {
      const token = overrideToken ?? getAccessToken();
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
    }

    if (MUTATION_METHODS.has(method)) {
      headers.set('X-CSRF-Token', getCsrfToken());
      if (method === 'POST' && !headers.has('Idempotency-Key')) {
        headers.set('Idempotency-Key', options.idempotentKey ?? generateIdempotencyKey());
      }
    }

    const { schema: _s, maxBytes: _m, idempotentKey: _i, skipAuth: _sa, ...kyOpts } = options;

    return rawClient(fullUrl, {
      ...kyOpts,
      method,
      credentials: env.VITE_AUTH_MODE === 'cookie' ? 'include' : 'same-origin',
      headers,
    });
  };

  try {
    const response = await execute().catch(async (err: unknown) => {
      if (err instanceof HTTPError && err.response.status === 401 && !options.skipAuth) {
        const refreshed = await refreshAccessTokenSingleFlight();
        if (refreshed) {
          return execute(refreshed);
        }
      }
      throw err;
    });

    const contentLengthHeader = response.headers.get('content-length');
    if (contentLengthHeader) {
      const declaredBytes = Number.parseInt(contentLengthHeader, 10);
      if (!Number.isNaN(declaredBytes) && declaredBytes > maxBytes) {
        throw new ApiError({
          status: 413,
          code: 'RESPONSE_TOO_LARGE',
          message: 'Response payload exceeded the safety limit.',
        });
      }
    }

    if (response.status === 204) {
      return undefined as TOutput;
    }

    const contentType = response.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) {
      throw new ApiError({
        status: response.status,
        code: 'INVALID_CONTENT_TYPE',
        message: 'Unexpected response format from server.',
      });
    }

    const text = await response.text();
    if (text.length > maxBytes) {
      throw new ApiError({
        status: 413,
        code: 'RESPONSE_TOO_LARGE',
        message: 'Response payload exceeded the safety limit.',
      });
    }

    const jsonData: unknown = JSON.parse(text);
    if (options.schema) {
      const parsed = options.schema.safeParse(jsonData);
      if (!parsed.success) {
        throw new ApiError({
          status: 502,
          code: 'INVALID_RESPONSE_SCHEMA',
          message: 'Server response failed validation.',
        });
      }
      return parsed.data;
    }

    return jsonData as TOutput;
  } catch (error) {
    throw await normalizeHttpError(error);
  }
}
