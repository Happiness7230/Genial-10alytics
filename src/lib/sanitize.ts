import DOMPurify from 'dompurify';
import { safeUrl } from './security';

const ALLOWED_TAGS = [
  'p',
  'br',
  'strong',
  'em',
  'u',
  's',
  'code',
  'pre',
  'blockquote',
  'ul',
  'ol',
  'li',
  'h1',
  'h2',
  'h3',
  'h4',
  'a',
  'hr',
  'table',
  'thead',
  'tbody',
  'tr',
  'th',
  'td',
];

const ALLOWED_ATTR = ['href', 'title', 'target', 'rel', 'class'];

let hooksInstalled = false;

function ensurePurifyHooks(): void {
  if (hooksInstalled || typeof window === 'undefined') return;
  hooksInstalled = true;

  DOMPurify.addHook('afterSanitizeAttributes', (node) => {
    if (node.tagName === 'A') {
      const href = node.getAttribute('href');
      const cleaned = safeUrl(href);
      if (!cleaned) {
        node.removeAttribute('href');
      } else {
        node.setAttribute('href', cleaned);
        if (cleaned.startsWith('http://') || cleaned.startsWith('https://')) {
          node.setAttribute('target', '_blank');
          node.setAttribute('rel', 'noopener noreferrer');
        }
      }
    }
  });
}

export function sanitizeHtml(dirtyHtml: string): string {
  ensurePurifyHooks();
  return DOMPurify.sanitize(dirtyHtml, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed', 'svg', 'math', 'form', 'input'],
    FORBID_ATTR: ['style', 'onerror', 'onload', 'onclick', 'onmouseover'],
    ALLOW_DATA_ATTR: false,
  });
}

function escapeHtmlText(raw: string): string {
  return raw
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatInlineMarkdown(escapedLine: string): string {
  return escapedLine
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_match, label: string, url: string) => {
      const verified = safeUrl(url.replaceAll('&amp;', '&'));
      if (!verified) return label;
      return `<a href="${escapeHtmlText(verified)}">${label}</a>`;
    });
}

/**
 * Converts a safe subset of Markdown to sanitized HTML (no raw HTML passthrough).
 */
export function markdownToSafeHtml(markdown: string): string {
  const lines = markdown.replaceAll('\r\n', '\n').split('\n');
  const htmlParts: string[] = [];
  let inList = false;
  let inCode = false;
  const codeLines: string[] = [];

  const closeList = () => {
    if (inList) {
      htmlParts.push('</ul>');
      inList = false;
    }
  };

  for (const rawLine of lines) {
    if (rawLine.startsWith('```')) {
      closeList();
      if (inCode) {
        htmlParts.push(`<pre><code>${escapeHtmlText(codeLines.join('\n'))}</code></pre>`);
        codeLines.length = 0;
        inCode = false;
      } else {
        inCode = true;
      }
      continue;
    }

    if (inCode) {
      codeLines.push(rawLine);
      continue;
    }

    const trimmed = rawLine.trim();
    if (trimmed === '') {
      closeList();
      continue;
    }

    if (trimmed === '---' || trimmed === '***') {
      closeList();
      htmlParts.push('<hr />');
      continue;
    }

    const headingMatch = /^(#{1,4})\s+(.+)$/.exec(trimmed);
    if (headingMatch?.[1] && headingMatch[2]) {
      closeList();
      const level = headingMatch[1].length;
      htmlParts.push(`<h${level}>${formatInlineMarkdown(escapeHtmlText(headingMatch[2]))}</h${level}>`);
      continue;
    }

    if (trimmed.startsWith('> ')) {
      closeList();
      htmlParts.push(
        `<blockquote><p>${formatInlineMarkdown(escapeHtmlText(trimmed.slice(2)))}</p></blockquote>`,
      );
      continue;
    }

    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      if (!inList) {
        htmlParts.push('<ul>');
        inList = true;
      }
      htmlParts.push(`<li>${formatInlineMarkdown(escapeHtmlText(trimmed.slice(2)))}</li>`);
      continue;
    }

    closeList();
    htmlParts.push(`<p>${formatInlineMarkdown(escapeHtmlText(trimmed))}</p>`);
  }

  closeList();
  if (inCode) {
    htmlParts.push(`<pre><code>${escapeHtmlText(codeLines.join('\n'))}</code></pre>`);
  }

  return sanitizeHtml(htmlParts.join('\n'));
}
