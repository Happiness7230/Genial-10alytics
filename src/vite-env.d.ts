import type {} from 'vite/client';

interface ImportMetaEnv {
  readonly VITE_APP_NAME?: string;
  readonly VITE_APP_ENV?: string;
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_ALLOWED_ORIGINS?: string;
  readonly VITE_AUTH_MODE?: string;
  readonly VITE_DEFAULT_LOCALE?: string;
  readonly VITE_ENABLE_MSW?: string;
  readonly VITE_CSP_MODE?: string;
  readonly VITE_SENTRY_DSN?: string;
  readonly VITE_FEATURE_PWA?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
