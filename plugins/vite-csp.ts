import crypto from 'node:crypto';
import type { Plugin, ViteDevServer } from 'vite';

export type CspMode = 'report-only' | 'enforce';

export interface CspPluginOptions {
  mode?: CspMode;
  apiOrigin?: string;
  sentryOrigin?: string;
  reportUri?: string;
  isDev?: boolean;
}

export function buildCspDirectives(options: {
  nonce: string;
  apiOrigin: string;
  sentryOrigin: string;
  reportUri: string;
  isDev: boolean;
}): string {
  const connectSources = ["'self'"];
  if (options.apiOrigin) {
    connectSources.push(options.apiOrigin);
  }
  if (options.sentryOrigin) {
    connectSources.push(options.sentryOrigin);
  }
  if (options.isDev) {
    connectSources.push('ws:', 'wss:', 'http://localhost:*', 'http://127.0.0.1:*');
  }

  // Note: Vite HMR in dev injects inline module scripts; in dev we attach the per-request nonce.
  // In production builds, all scripts and styles are external hashed assets under 'self'.
  const scriptSrc = options.isDev
    ? `'self' 'nonce-${options.nonce}'`
    : `'self' 'nonce-${options.nonce}'`;
  const styleSrc = options.isDev
    ? `'self' 'nonce-${options.nonce}' 'unsafe-inline'`
    : `'self' 'nonce-${options.nonce}'`;

  const directives = [
    "default-src 'none'",
    `script-src ${scriptSrc}`,
    `style-src ${styleSrc}`,
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src ${connectSources.join(' ')}`,
    "media-src 'self' blob:",
    "worker-src 'self' blob:",
    "manifest-src 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "trusted-types genial-ui default",
    "require-trusted-types-for 'script'",
    `report-to csp-endpoint`,
    `report-uri ${options.reportUri}`,
  ];

  if (!options.isDev) {
    directives.push('upgrade-insecure-requests');
  }

  return directives.join('; ');
}

export function buildSecurityHeaders(options: {
  nonce: string;
  mode: CspMode;
  apiOrigin: string;
  sentryOrigin: string;
  reportUri: string;
  isDev: boolean;
}): Record<string, string> {
  const cspHeaderName =
    options.mode === 'enforce'
      ? 'Content-Security-Policy'
      : 'Content-Security-Policy-Report-Only';

  const cspValue = buildCspDirectives({
    nonce: options.nonce,
    apiOrigin: options.apiOrigin,
    sentryOrigin: options.sentryOrigin,
    reportUri: options.reportUri,
    isDev: options.isDev,
  });

  const headers: Record<string, string> = {
    [cspHeaderName]: cspValue,
    'Reporting-Endpoints': `csp-endpoint="${options.reportUri}"`,
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy':
      'accelerometer=(), autoplay=(), camera=(), display-capture=(), encrypted-media=(), fullscreen=(self), geolocation=(), gyroscope=(), hid=(), idle-detection=(), magnetometer=(), microphone=(), midi=(), payment=(), picture-in-picture=(), publickey-credentials-get=(self), screen-wake-lock=(), serial=(), usb=(), xr-spatial-tracking=()',
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Cross-Origin-Resource-Policy': 'same-origin',
    'X-Frame-Options': 'DENY',
  };

  if (!options.isDev) {
    headers['Strict-Transport-Security'] = 'max-age=63072000; includeSubDomains; preload';
  }

  return headers;
}

export function viteCspPlugin(options: CspPluginOptions = {}): Plugin {
  const mode: CspMode = options.mode ?? 'report-only';
  const apiOrigin = options.apiOrigin ?? '';
  const sentryOrigin = options.sentryOrigin ?? '';
  const reportUri = options.reportUri ?? '/api/csp-report';
  let isDev = options.isDev ?? true;

  const attachMiddleware = (server: ViteDevServer | { middlewares: ViteDevServer['middlewares'] }) => {
    server.middlewares.use((req, res, next) => {
      const nonce = crypto.randomBytes(16).toString('base64');
      (req as { cspNonce?: string }).cspNonce = nonce;

      const headers = buildSecurityHeaders({
        nonce,
        mode,
        apiOrigin,
        sentryOrigin,
        reportUri,
        isDev,
      });

      for (const [key, value] of Object.entries(headers)) {
        res.setHeader(key, value);
      }

      next();
    });
  };

  return {
    name: 'genial-csp-headers',
    configResolved(config) {
      isDev = config.command === 'serve';
    },
    configureServer(server) {
      attachMiddleware(server);
    },
    configurePreviewServer(server) {
      isDev = false;
      attachMiddleware(server);
    },
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const req = (ctx as { server?: unknown; originalUrl?: string } & {
          req?: { cspNonce?: string };
        }).req;
        const nonce = req?.cspNonce ?? '__CSP_NONCE__';
        return html
          .replace(/<script(?![^>]*\bnonce=)/gi, `<script nonce="${nonce}"`)
          .replace(/<style(?![^>]*\bnonce=)/gi, `<style nonce="${nonce}"`)
          .replace(/__CSP_NONCE__/g, nonce);
      },
    },
  };
}
