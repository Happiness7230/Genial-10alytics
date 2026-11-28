const ALLOWED_URL_PROTOCOLS = new Set(['http:', 'https:', 'mailto:', 'tel:']);

const SECRET_KEY_PATTERN =
  /(pass(word|phrase)?|secret|token|api[-_]?key|auth(orization)?|cookie|session|private[-_]?key|credential|bearer|cvv|ssn)/i;

/**
 * Validates user-supplied URLs for href/src/redirect usage.
 * Allows relative paths starting with "/" (excluding protocol-relative "//")
 * and strictly allowlisted protocols (http, https, mailto, tel).
 */
export function safeUrl(raw: string | null | undefined): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (trimmed.length === 0) return null;

  // Reject control characters and whitespace tricks before protocol parsing
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001F\u007F]/.test(trimmed)) {
    return null;
  }

  // Allow safe same-origin relative paths (never "//evil.com" or "/\evil.com")
  if (trimmed.startsWith('/') && !trimmed.startsWith('//') && !trimmed.startsWith('/\\')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (!ALLOWED_URL_PROTOCOLS.has(parsed.protocol)) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Protects against open redirects by allowing only relative same-origin paths.
 */
export function safeRedirectPath(raw: string | null | undefined, fallback = '/'): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  if (
    trimmed.startsWith('/') &&
    !trimmed.startsWith('//') &&
    !trimmed.startsWith('/\\') &&
    // eslint-disable-next-line no-control-regex
    !/[\u0000-\u001F\u007F]/.test(trimmed)
  ) {
    return trimmed;
  }
  return fallback;
}

export function isSecretKeyName(key: string): boolean {
  return SECRET_KEY_PATTERN.test(key);
}

/**
 * Redacts secret-like keys recursively while guarding against prototype pollution keys.
 */
export function redactSensitiveData(value: unknown, depth = 0): unknown {
  if (depth > 16 || value === null || typeof value !== 'object') {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map((item) => redactSensitiveData(item, depth + 1));
  }

  const out: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
      continue;
    }
    if (isSecretKeyName(key)) {
      out[key] = '[REDACTED]';
    } else {
      out[key] = redactSensitiveData(entry, depth + 1);
    }
  }
  return out;
}

/**
 * Escapes CSV cells against spreadsheet formula injection (=, +, -, @, tab, CR).
 */
export function escapeCsvCell(raw: string | number | boolean | null | undefined): string {
  if (raw === null || raw === undefined) return '';
  const text = String(raw);
  const formulaPrefix = /^[=+\-@\t\r]/;
  const safeText = formulaPrefix.test(text) ? `'${text}` : text;
  if (/[",\n\r]/.test(safeText)) {
    return `"${safeText.replaceAll('"', '""')}"`;
  }
  return safeText;
}

/**
 * Sanitizes uploaded filenames (strips path traversal, control chars, and reserves safe characters).
 */
export function sanitizeFilename(name: string): string {
  const base = name.split(/[/\\]/).pop() ?? 'file';
  const cleaned = base
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001F\u007F<>:"|?*]/g, '_')
    .replace(/^\.+/, '')
    .trim();
  return cleaned.length > 0 ? cleaned.slice(0, 180) : 'untitled-file';
}

export interface MagicByteRule {
  mime: string;
  extensions: readonly string[];
  matches: (bytes: Uint8Array) => boolean;
}

const MAGIC_BYTE_RULES: readonly MagicByteRule[] = [
  {
    mime: 'image/png',
    extensions: ['.png'],
    matches: (b) =>
      b.length >= 8 &&
      b[0] === 0x89 &&
      b[1] === 0x50 &&
      b[2] === 0x4e &&
      b[3] === 0x47 &&
      b[4] === 0x0d &&
      b[5] === 0x0a &&
      b[6] === 0x1a &&
      b[7] === 0x0a,
  },
  {
    mime: 'image/jpeg',
    extensions: ['.jpg', '.jpeg'],
    matches: (b) => b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  },
  {
    mime: 'image/gif',
    extensions: ['.gif'],
    matches: (b) =>
      b.length >= 6 &&
      b[0] === 0x47 &&
      b[1] === 0x49 &&
      b[2] === 0x46 &&
      b[3] === 0x38 &&
      (b[4] === 0x37 || b[4] === 0x39) &&
      b[5] === 0x61,
  },
  {
    mime: 'image/webp',
    extensions: ['.webp'],
    matches: (b) =>
      b.length >= 12 &&
      b[0] === 0x52 &&
      b[1] === 0x49 &&
      b[2] === 0x46 &&
      b[3] === 0x46 &&
      b[8] === 0x57 &&
      b[9] === 0x45 &&
      b[10] === 0x42 &&
      b[11] === 0x50,
  },
  {
    mime: 'application/pdf',
    extensions: ['.pdf'],
    matches: (b) =>
      b.length >= 4 && b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46,
  },
];

export interface FileValidationOptions {
  maxBytes: number;
  acceptedTypes?: readonly string[];
}

export interface FileValidationResult {
  valid: boolean;
  sanitizedName: string;
  reason?: string;
}

async function readBlobBytes(blob: Blob): Promise<Uint8Array> {
  if (typeof blob.arrayBuffer === 'function') {
    return new Uint8Array(await blob.arrayBuffer());
  }
  return new Promise<Uint8Array>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (reader.result instanceof ArrayBuffer) {
        resolve(new Uint8Array(reader.result));
      } else {
        resolve(new Uint8Array(0));
      }
    };
    reader.onerror = () => {
      reject(new Error('Failed to read file header.'));
    };
    reader.readAsArrayBuffer(blob);
  });
}

export async function validateUploadFile(
  file: File,
  options: FileValidationOptions,
): Promise<FileValidationResult> {
  const sanitizedName = sanitizeFilename(file.name);
  if (file.size === 0) {
    return { valid: false, sanitizedName, reason: 'File is empty.' };
  }
  if (file.size > options.maxBytes) {
    return {
      valid: false,
      sanitizedName,
      reason: `File exceeds the ${(options.maxBytes / (1024 * 1024)).toFixed(1)} MB limit.`,
    };
  }

  const lowerName = sanitizedName.toLowerCase();
  const dotIndex = lowerName.lastIndexOf('.');
  const extension = dotIndex >= 0 ? lowerName.slice(dotIndex) : '';

  if (options.acceptedTypes && options.acceptedTypes.length > 0) {
    const allowed = options.acceptedTypes.some((accept) => {
      const normalized = accept.trim().toLowerCase();
      if (normalized.startsWith('.')) {
        return extension === normalized;
      }
      if (normalized.endsWith('/*')) {
        const prefix = normalized.slice(0, -1);
        return file.type.toLowerCase().startsWith(prefix);
      }
      return file.type.toLowerCase() === normalized;
    });

    if (!allowed) {
      return { valid: false, sanitizedName, reason: 'File type is not supported.' };
    }
  }

  // Verify magic bytes for binary formats where signature is known
  const headerSlice = file.slice(0, 16);
  const bytes = await readBlobBytes(headerSlice);

  const ruleForType = MAGIC_BYTE_RULES.find(
    (rule) => rule.mime === file.type.toLowerCase() || rule.extensions.includes(extension),
  );

  if (ruleForType && !ruleForType.matches(bytes)) {
    return {
      valid: false,
      sanitizedName,
      reason: 'File contents do not match its declared file type.',
    };
  }

  return { valid: true, sanitizedName };
}
