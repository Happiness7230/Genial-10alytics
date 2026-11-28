import { describe, expect, it } from 'vitest';
import { buildCspDirectives, buildSecurityHeaders } from './vite-csp';

describe('CSP and security headers scaffolding', () => {
  it('builds strict CSP with nonces, trusted types, and zero unsafe script directives', () => {
    const csp = buildCspDirectives({
      nonce: 'abc123nonce',
      apiOrigin: 'https://api.genial.example.com',
      sentryOrigin: '',
      reportUri: '/api/csp-report',
      isDev: false,
    });

    expect(csp).toContain("default-src 'none'");
    expect(csp).toContain("script-src 'self' 'nonce-abc123nonce'");
    expect(csp).toContain("style-src 'self' 'nonce-abc123nonce'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("base-uri 'none'");
    expect(csp).toContain("require-trusted-types-for 'script'");
    expect(csp).toContain('upgrade-insecure-requests');
    expect(csp).not.toContain("'unsafe-inline'");
    expect(csp).not.toContain("'unsafe-eval'");
  });

  it('switches header name between report-only and enforce modes', () => {
    const reportOnly = buildSecurityHeaders({
      nonce: 'n1',
      mode: 'report-only',
      apiOrigin: '',
      sentryOrigin: '',
      reportUri: '/api/csp-report',
      isDev: false,
    });
    expect(reportOnly['Content-Security-Policy-Report-Only']).toBeDefined();
    expect(reportOnly['Content-Security-Policy']).toBeUndefined();
    expect(reportOnly['X-Frame-Options']).toBe('DENY');
    expect(reportOnly['Strict-Transport-Security']).toContain('preload');

    const enforced = buildSecurityHeaders({
      nonce: 'n1',
      mode: 'enforce',
      apiOrigin: '',
      sentryOrigin: '',
      reportUri: '/api/csp-report',
      isDev: false,
    });
    expect(enforced['Content-Security-Policy']).toBeDefined();
    expect(enforced['Content-Security-Policy-Report-Only']).toBeUndefined();
  });
});
