import { WrapText } from 'lucide-react';
import { useState } from 'react';
import { CopyButton } from '@/components/ui/CopyButton';
import { Toggle } from '@/components/ui/Toggle';
import { cn } from '@/lib/cn';

export interface CodeBlockProps {
  code: string;
  language?: string;
  filename?: string;
  showLineNumbers?: boolean;
  defaultWrap?: boolean;
  className?: string;
}

export function CodeBlock({
  code,
  language = 'text',
  filename,
  showLineNumbers = true,
  defaultWrap = false,
  className,
}: CodeBlockProps) {
  const [wrap, setWrap] = useState(defaultWrap);
  const lines = code.replace(/\n$/, '').split('\n');

  return (
    <figure
      className={cn(
        'overflow-hidden rounded-xl border border-border bg-surface shadow-e1',
        className,
      )}
    >
      <figcaption className="flex items-center justify-between gap-2 border-b border-border bg-surface-2 px-3 py-2">
        <div className="flex min-w-0 items-center gap-2">
          {filename ? (
            <span className="truncate font-mono text-xs font-medium text-text">{filename}</span>
          ) : null}
          <span className="rounded-xs border border-border bg-surface px-1.5 py-0.5 font-mono text-caption text-text-3">
            {language}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <Toggle
            size="sm"
            variant="ghost"
            pressed={wrap}
            onPressedChange={setWrap}
            aria-label="Toggle line wrap"
          >
            <WrapText className="h-3.5 w-3.5" aria-hidden="true" />
          </Toggle>
          <CopyButton value={code} size="sm" variant="ghost" ariaLabel="Copy code" />
        </div>
      </figcaption>

      <pre
        className={cn(
          'overflow-x-auto p-3 font-mono text-xs leading-relaxed text-text',
          wrap ? 'whitespace-pre-wrap break-words' : 'whitespace-pre',
        )}
      >
        <code>
          {lines.map((line, index) => (
            <span key={index} className="table-row">
              {showLineNumbers ? (
                <span className="table-cell select-none pe-4 text-end tabular-nums text-text-3">
                  {index + 1}
                </span>
              ) : null}
              <span className="table-cell">{line || ' '}</span>
            </span>
          ))}
        </code>
      </pre>
    </figure>
  );
}
