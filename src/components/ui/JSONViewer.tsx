import { ChevronRight, Eye, EyeOff, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CopyButton } from '@/components/ui/CopyButton';
import { cn } from '@/lib/cn';
import { isSecretKeyName, redactSensitiveData } from '@/lib/security';

export interface JSONViewerProps {
  data: unknown;
  defaultExpandedDepth?: number;
  redactSecrets?: boolean;
  searchable?: boolean;
  className?: string;
}

interface JsonNodeProps {
  name?: string | undefined;
  value: unknown;
  depth: number;
  defaultExpandedDepth: number;
  searchQuery: string;
  redactSecrets: boolean;
}

function JsonNode({
  name,
  value,
  depth,
  defaultExpandedDepth,
  searchQuery,
  redactSecrets,
}: JsonNodeProps) {
  const [expanded, setExpanded] = useState(depth < defaultExpandedDepth);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (!revealed) return;
    const timer = setTimeout(() => {
      setRevealed(false);
    }, 10_000);
    return () => {
      clearTimeout(timer);
    };
  }, [revealed]);

  const isSecret = Boolean(name && redactSecrets && isSecretKeyName(name));
  const matchesQuery =
    searchQuery.length > 0 &&
    ((name?.toLowerCase().includes(searchQuery) ?? false) ||
      (typeof value === 'string' && !isSecret && value.toLowerCase().includes(searchQuery)));

  if (value === null || typeof value !== 'object') {
    const renderedValue = isSecret && !revealed ? '"•••••••• (redacted)"' : JSON.stringify(value);
    const valueTone =
      isSecret && !revealed
        ? 'text-warning-text'
        : typeof value === 'string'
          ? 'text-success-text'
          : typeof value === 'number'
            ? 'text-info-text'
            : typeof value === 'boolean'
              ? 'text-brand-text'
              : 'text-text-3';

    return (
      <div className={cn('flex items-center gap-1.5 py-0.5 ps-4 font-mono text-xs', matchesQuery && 'bg-brand-subtle rounded-xs')}>
        {name !== undefined ? <span className="text-text-2">&ldquo;{name}&rdquo;:</span> : null}
        <span className={cn('break-all', valueTone)}>{renderedValue}</span>
        {isSecret ? (
          <button
            type="button"
            aria-label={revealed ? `Hide ${name}` : `Reveal ${name}`}
            onClick={() => {
              setRevealed((p) => !p);
            }}
            className="ms-1 inline-flex h-5 w-5 items-center justify-center rounded-xs text-text-3 hover:bg-overlay-hover hover:text-text"
          >
            {revealed ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
          </button>
        ) : null}
      </div>
    );
  }

  const entries: readonly (readonly [string, unknown])[] = Array.isArray(value)
    ? value.map((item: unknown, idx): readonly [string, unknown] => [String(idx), item])
    : Object.entries(value as Record<string, unknown>);
  const openBracket = Array.isArray(value) ? '[' : '{';
  const closeBracket = Array.isArray(value) ? ']' : '}';

  return (
    <div className="font-mono text-xs">
      <button
        type="button"
        onClick={() => {
          setExpanded((p) => !p);
        }}
        aria-expanded={expanded}
        className={cn(
          'flex w-full items-center gap-1 rounded-xs py-0.5 text-start hover:bg-overlay-hover',
          matchesQuery && 'bg-brand-subtle',
        )}
      >
        <ChevronRight
          className={cn('h-3.5 w-3.5 shrink-0 text-text-3 transition-transform', expanded && 'rotate-90')}
          aria-hidden="true"
        />
        {name !== undefined ? <span className="text-text-2">&ldquo;{name}&rdquo;:</span> : null}
        <span className="text-text-3">
          {openBracket}
          {!expanded ? ` ${entries.length} ${entries.length === 1 ? 'item' : 'items'} ${closeBracket}` : ''}
        </span>
      </button>

      {expanded ? (
        <div className="ms-3 border-s border-border-subtle ps-2">
          {entries.map(([k, v]) => (
            <JsonNode
              key={k}
              name={Array.isArray(value) ? undefined : k}
              value={v}
              depth={depth + 1}
              defaultExpandedDepth={defaultExpandedDepth}
              searchQuery={searchQuery}
              redactSecrets={redactSecrets}
            />
          ))}
          <div className="ps-4 text-text-3">{closeBracket}</div>
        </div>
      ) : null}
    </div>
  );
}

export function JSONViewer({
  data,
  defaultExpandedDepth = 2,
  redactSecrets = true,
  searchable = true,
  className,
}: JSONViewerProps) {
  const [search, setSearch] = useState('');
  const safeCopyJson = JSON.stringify(redactSecrets ? redactSensitiveData(data) : data, null, 2);

  return (
    <div className={cn('overflow-hidden rounded-xl border border-border bg-surface shadow-e1', className)}>
      <div className="flex items-center justify-between gap-2 border-b border-border bg-surface-2 px-3 py-2">
        {searchable ? (
          <div className="flex flex-1 items-center gap-1.5 rounded-sm border border-border bg-surface px-2 py-1">
            <Search className="h-3.5 w-3.5 text-text-3" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
              }}
              placeholder="Filter keys or values..."
              aria-label="Filter JSON keys or values"
              className="w-full bg-transparent text-xs text-text placeholder:text-text-3 focus:outline-none"
            />
          </div>
        ) : (
          <span className="font-mono text-xs font-medium text-text-2">JSON</span>
        )}
        <CopyButton value={safeCopyJson} size="sm" variant="ghost" ariaLabel="Copy redacted JSON" />
      </div>

      <div className="max-h-96 overflow-auto p-3">
        <JsonNode
          value={data}
          depth={0}
          defaultExpandedDepth={defaultExpandedDepth}
          searchQuery={search.trim().toLowerCase()}
          redactSecrets={redactSecrets}
        />
      </div>
    </div>
  );
}
