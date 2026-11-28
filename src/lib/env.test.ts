import { describe, expect, it } from 'vitest';
import { validateEnv } from './env';

describe('validateEnv', () => {
  it('accepts valid development defaults', () => {
    const result = validateEnv({
      VITE_APP_NAME: 'Genial',
      VITE_APP_ENV: 'development',
      VITE_API_BASE_URL: 'http://localhost:5173/api',
      VITE_ALLOWED_ORIGINS: 'http://localhost:5173',
      VITE_AUTH_MODE: 'memory-token',
      VITE_DEFAULT_LOCALE: 'en',
      VITE_ENABLE_MSW: 'true',
      VITE_CSP_MODE: 'report-only',
      VITE_SENTRY_DSN: '',
      VITE_FEATURE_PWA: 'true',
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.env.VITE_APP_NAME).toBe('Genial');
      expect(result.env.VITE_ALLOWED_ORIGINS).toEqual(['http://localhost:5173']);
      expect(result.env.VITE_ENABLE_MSW).toBe(true);
    }
  });

  it('rejects non-HTTPS API URL and MSW enabled in production', () => {
    const result = validateEnv({
      VITE_APP_ENV: 'production',
      VITE_API_BASE_URL: 'http://api.genial.example.com',
      VITE_ENABLE_MSW: 'true',
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      const paths = result.issues.map((issue) => issue.path);
      expect(paths).toContain('VITE_API_BASE_URL');
      expect(paths).toContain('VITE_ENABLE_MSW');
    }
  });

  it('rejects invalid origin entries', () => {
    const result = validateEnv({
      VITE_ALLOWED_ORIGINS: 'ftp://bad.example.com,not-a-url',
    });
    expect(result.ok).toBe(false);
  });
});
