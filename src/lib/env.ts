import { z } from 'zod';

const originListSchema = z
  .string()
  .default('')
  .transform((raw) =>
    raw
      .split(',')
      .map((item) => item.trim())
      .filter((item) => item.length > 0),
  )
  .refine(
    (origins) =>
      origins.every((origin) => {
        try {
          const parsed = new URL(origin);
          return parsed.protocol === 'https:' || parsed.protocol === 'http:';
        } catch {
          return false;
        }
      }),
    { message: 'VITE_ALLOWED_ORIGINS must contain valid http(s) origins.' },
  );

const booleanStringSchema = z
  .enum(['true', 'false', ''])
  .default('false')
  .transform((value) => value === 'true');

export const envSchema = z
  .object({
    VITE_APP_NAME: z.string().trim().min(1).max(64).default('Genial'),
    VITE_APP_ENV: z.enum(['development', 'staging', 'production', 'test']).default('development'),
    VITE_API_BASE_URL: z
      .string()
      .trim()
      .url('VITE_API_BASE_URL must be a valid URL.')
      .default('http://localhost:5173/api'),
    VITE_ALLOWED_ORIGINS: originListSchema,
    VITE_AUTH_MODE: z.enum(['memory-token', 'cookie']).default('memory-token'),
    VITE_DEFAULT_LOCALE: z.enum(['en', 'fr', 'ar']).default('en'),
    VITE_ENABLE_MSW: booleanStringSchema,
    VITE_CSP_MODE: z.enum(['report-only', 'enforce']).default('report-only'),
    VITE_SENTRY_DSN: z
      .string()
      .trim()
      .default('')
      .refine((val) => val === '' || URL.canParse(val), {
        message: 'VITE_SENTRY_DSN must be empty or a valid URL.',
      }),
    VITE_FEATURE_PWA: booleanStringSchema,
  })
  .superRefine((data, ctx) => {
    if (data.VITE_APP_ENV === 'production') {
      if (!data.VITE_API_BASE_URL.startsWith('https://')) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['VITE_API_BASE_URL'],
          message: 'Production builds require an https:// VITE_API_BASE_URL.',
        });
      }
      if (data.VITE_ENABLE_MSW) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['VITE_ENABLE_MSW'],
          message: 'VITE_ENABLE_MSW must be false in production builds.',
        });
      }
    }
  });

export type AppEnv = z.infer<typeof envSchema>;

export interface EnvValidationResult {
  ok: true;
  env: AppEnv;
}

export interface EnvValidationFailure {
  ok: false;
  issues: { path: string; message: string }[];
}

export function validateEnv(raw: Record<string, unknown>): EnvValidationResult | EnvValidationFailure {
  const parsed = envSchema.safeParse(raw);
  if (parsed.success) {
    return { ok: true, env: parsed.data };
  }
  return {
    ok: false,
    issues: parsed.error.issues.map((issue) => ({
      path: issue.path.join('.') || 'env',
      message: issue.message,
    })),
  };
}

let cachedEnv: AppEnv | null = null;
let cachedEnvFailure: EnvValidationFailure | null = null;

function resolveInitialEnv(): void {
  if (cachedEnv !== null || cachedEnvFailure !== null) return;
  const metaEnv: Record<string, unknown> = { ...import.meta.env };
  if (
    (typeof metaEnv.VITE_API_BASE_URL !== 'string' || metaEnv.VITE_API_BASE_URL.trim() === '') &&
    import.meta.env.PROD &&
    typeof window !== 'undefined'
  ) {
    metaEnv.VITE_API_BASE_URL = `${window.location.origin}/api`;
  }
  const result = validateEnv(metaEnv);
  if (result.ok) {
    cachedEnv = result.env;
  } else {
    cachedEnvFailure = result;
  }
}

export function getEnvValidationState(): EnvValidationResult | EnvValidationFailure {
  resolveInitialEnv();
  if (cachedEnv !== null) {
    return { ok: true, env: cachedEnv };
  }
  return cachedEnvFailure ?? { ok: false, issues: [{ path: 'env', message: 'Unknown environment error.' }] };
}

export function getEnv(): AppEnv {
  const state = getEnvValidationState();
  if (!state.ok) {
    const summary = state.issues.map((i) => `${i.path}: ${i.message}`).join('; ');
    throw new Error(`Invalid application environment configuration (${summary})`);
  }
  return state.env;
}
