import { useMemo } from 'react';
import { SafeHtml } from '@/components/shared/SafeHtml';
import { cn } from '@/lib/cn';
import { markdownToSafeHtml } from '@/lib/sanitize';

export interface MarkdownViewerProps {
  markdown: string;
  className?: string;
}

export function MarkdownViewer({ markdown, className }: MarkdownViewerProps) {
  const html = useMemo(() => markdownToSafeHtml(markdown), [markdown]);

  return (
    <SafeHtml
      as="article"
      html={html}
      className={cn(
        'space-y-3 [&_h1]:text-2xl [&_h1]:font-semibold [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:text-lg [&_h3]:font-semibold',
        '[&_p]:text-text-2 [&_a]:text-brand-text [&_a]:underline [&_code]:rounded-xs [&_code]:bg-surface-2 [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs',
        '[&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:border [&_pre]:border-border [&_pre]:bg-surface-2 [&_pre]:p-3',
        '[&_blockquote]:border-s-2 [&_blockquote]:border-brand-border [&_blockquote]:ps-3 [&_blockquote]:text-text-2',
        '[&_ul]:list-disc [&_ul]:ps-5 [&_ul]:text-text-2',
        className,
      )}
    />
  );
}
