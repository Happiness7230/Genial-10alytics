import { describe, expect, it } from 'vitest';
import { markdownToSafeHtml, sanitizeHtml } from './sanitize';
import {
  escapeCsvCell,
  isSecretKeyName,
  redactSensitiveData,
  safeRedirectPath,
  safeUrl,
  sanitizeFilename,
  validateUploadFile,
} from './security';

describe('security primitives & XSS corpus', () => {
  it('validates safe URLs and blocks dangerous schemes', () => {
    expect(safeUrl('https://genial.example.com/path?a=1')).toBe('https://genial.example.com/path?a=1');
    expect(safeUrl('/dashboard/settings')).toBe('/dashboard/settings');
    expect(safeUrl('mailto:team@genial.example.com')).toBe('mailto:team@genial.example.com');
    expect(safeUrl('tel:+14155552671')).toBe('tel:+14155552671');

    const jsProto = ['java', 'script:'].join('');
    expect(safeUrl(`${jsProto}alert(1)`)).toBeNull();
    expect(safeUrl('data:text/html,<script>alert(1)</script>')).toBeNull();
    expect(safeUrl('vbscript:msgbox(1)')).toBeNull();
    expect(safeUrl('//evil.example.com')).toBeNull();
    expect(safeUrl('https://evil.com/\u0000foo')).toBeNull();
  });

  it('prevents open redirects', () => {
    expect(safeRedirectPath('/settings/team')).toBe('/settings/team');
    expect(safeRedirectPath('https://evil.example.com')).toBe('/');
    expect(safeRedirectPath('//evil.example.com')).toBe('/');
    expect(safeRedirectPath('/\\evil.example.com')).toBe('/');
  });

  it('neutralizes XSS payloads in sanitizeHtml and markdownToSafeHtml', () => {
    const jsProto = ['java', 'script:'].join('');
    const xssCorpus = [
      '<script>alert("xss")</script><p>Safe</p>',
      '<img src="x" onerror="alert(1)" />',
      '<svg onload="alert(1)"><circle /></svg>',
      `<a href="${jsProto}alert(1)">Click</a>`,
      '<p onclick="alert(1)" style="color:red">Text</p>',
    ];

    for (const payload of xssCorpus) {
      const clean = sanitizeHtml(payload);
      expect(clean).not.toContain('<script');
      expect(clean).not.toContain('onerror');
      expect(clean).not.toContain('onload');
      expect(clean).not.toContain('onclick');
      expect(clean).not.toContain(jsProto);
      expect(clean).not.toContain('<svg');
    }

    const mdHtml = markdownToSafeHtml(`[Click](${jsProto}alert(1)) and [Docs](https://genial.dev)`);
    expect(mdHtml).not.toContain(jsProto);
    expect(mdHtml).toContain('rel="noopener noreferrer"');
  });

  it('redacts secret-like keys and guards prototype pollution', () => {
    const payload = JSON.parse(
      '{"user":"ada","apiKey":"sk_123","nested":{"password":"secret"},"__proto__":{"polluted":true}}',
    ) as unknown;

    const redacted = redactSensitiveData(payload) as Record<string, unknown>;
    expect(redacted.user).toBe('ada');
    expect(redacted.apiKey).toBe('[REDACTED]');
    expect((redacted.nested as Record<string, unknown>).password).toBe('[REDACTED]');
    expect(Object.prototype.hasOwnProperty.call(redacted, '__proto__')).toBe(false);
    expect(isSecretKeyName('bearerToken')).toBe(true);
  });

  it('escapes CSV formula injection prefixes', () => {
    expect(escapeCsvCell('=CMD("calc")')).toBe('"\'=CMD(""calc"")"');
    expect(escapeCsvCell('+1+1')).toBe("'+1+1");
    expect(escapeCsvCell('-10')).toBe("'-10");
    expect(escapeCsvCell('@SUM(A1:A2)')).toBe("'@SUM(A1:A2)");
    expect(escapeCsvCell('normal text')).toBe('normal text');
  });

  it('sanitizes filenames and verifies magic bytes on binary uploads', async () => {
    expect(sanitizeFilename('../../etc/passwd')).toBe('passwd');
    expect(sanitizeFilename('..hidden<file>.png')).toBe('hidden_file_.png');

    // Valid PNG magic header
    const validPng = new File(
      [new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00])],
      'avatar.png',
      { type: 'image/png' },
    );
    const okResult = await validateUploadFile(validPng, {
      maxBytes: 1024 * 1024,
      acceptedTypes: ['.png'],
    });
    expect(okResult.valid).toBe(true);

    // Spoofed PNG (executable/text bytes claiming image/png)
    const spoofedPng = new File([new TextEncoder().encode('#!/bin/sh')], 'fake.png', {
      type: 'image/png',
    });
    const badResult = await validateUploadFile(spoofedPng, {
      maxBytes: 1024 * 1024,
      acceptedTypes: ['.png'],
    });
    expect(badResult.valid).toBe(false);
    expect(badResult.reason).toContain('do not match');
  });
});
