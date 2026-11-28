import { useMemo } from 'react';
import { cn } from '@/lib/cn';
import { sanitizeHtml } from '@/lib/sanitize';

export interface SafeHtmlProps {
  html: string;
  className?: string;
  as?: 'div' | 'article' | 'section' | 'span';
}

/**
 * Audited HTML boundary. All HTML is sanitized via DOMPurify with a strict
 * tag/attribute allowlist and safeUrl() verification before rendering.
 */
export function SafeHtml({ html, className, as: Component = 'div' }: SafeHtmlProps) {
  const cleanHtml = useMemo(() => sanitizeHtml(html), [html]);

  return (
    <Component
      className={cn('prose-measure text-base text-text', className)}
      dangerouslySetInnerHTML={{ __html: cleanHtml }}
    />
  );
}
