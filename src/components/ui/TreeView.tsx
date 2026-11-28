import { ChevronRight, Folder, FileText } from 'lucide-react';
import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface TreeNode {
  id: string;
  label: string;
  icon?: ReactNode | undefined;
  children?: readonly TreeNode[] | undefined;
  disabled?: boolean | undefined;
}

export interface TreeViewProps {
  nodes: readonly TreeNode[];
  selectedId?: string | undefined;
  defaultExpandedIds?: readonly string[] | undefined;
  onSelect?: ((node: TreeNode) => void) | undefined;
  ariaLabel?: string | undefined;
  className?: string | undefined;
}

interface FlatNode {
  node: TreeNode;
  depth: number;
  parentId: string | null;
  hasChildren: boolean;
}

export function TreeView({
  nodes,
  selectedId,
  defaultExpandedIds = [],
  onSelect,
  ariaLabel = 'Tree navigation',
  className,
}: TreeViewProps) {
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(defaultExpandedIds));
  const [focusedId, setFocusedId] = useState<string | null>(() => nodes[0]?.id ?? null);
  const itemRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const visibleNodes = useMemo(() => {
    const flat: FlatNode[] = [];
    const walk = (list: readonly TreeNode[], depth: number, parentId: string | null) => {
      for (const node of list) {
        const hasChildren = Boolean(node.children && node.children.length > 0);
        flat.push({ node, depth, parentId, hasChildren });
        if (hasChildren && expanded.has(node.id) && node.children) {
          walk(node.children, depth + 1, node.id);
        }
      }
    };
    walk(nodes, 0, null);
    return flat;
  }, [expanded, nodes]);

  const toggleExpand = useCallback((id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const focusNode = useCallback((id: string) => {
    setFocusedId(id);
    itemRefs.current.get(id)?.focus();
  }, []);

  return (
    <div role="tree" aria-label={ariaLabel} className={cn('space-y-0.5', className)}>
      {visibleNodes.map(({ node, depth, parentId, hasChildren }, index) => {
        const isExpanded = expanded.has(node.id);
        const isSelected = node.id === selectedId;
        const isTabTarget = (focusedId ?? visibleNodes[0]?.node.id) === node.id;

        return (
          <button
            key={node.id}
            ref={(el) => {
              if (el) itemRefs.current.set(node.id, el);
              else itemRefs.current.delete(node.id);
            }}
            type="button"
            role="treeitem"
            tabIndex={isTabTarget ? 0 : -1}
            aria-expanded={hasChildren ? isExpanded : undefined}
            aria-selected={isSelected}
            aria-level={depth + 1}
            disabled={node.disabled}
            style={{ paddingInlineStart: `${depth * 16 + 8}px` }}
            onClick={() => {
              setFocusedId(node.id);
              if (hasChildren) toggleExpand(node.id);
              onSelect?.(node);
            }}
            onKeyDown={(event) => {
              if (event.key === 'ArrowDown') {
                event.preventDefault();
                const next = visibleNodes[index + 1];
                if (next) focusNode(next.node.id);
              } else if (event.key === 'ArrowUp') {
                event.preventDefault();
                const prev = visibleNodes[index - 1];
                if (prev) focusNode(prev.node.id);
              } else if (event.key === 'ArrowRight') {
                event.preventDefault();
                if (hasChildren && !isExpanded) {
                  toggleExpand(node.id);
                } else if (hasChildren && isExpanded && visibleNodes[index + 1]) {
                  const child = visibleNodes[index + 1];
                  if (child) focusNode(child.node.id);
                }
              } else if (event.key === 'ArrowLeft') {
                event.preventDefault();
                if (hasChildren && isExpanded) {
                  toggleExpand(node.id);
                } else if (parentId) {
                  focusNode(parentId);
                }
              } else if (event.key === 'Home') {
                event.preventDefault();
                const first = visibleNodes[0];
                if (first) focusNode(first.node.id);
              } else if (event.key === 'End') {
                event.preventDefault();
                const last = visibleNodes[visibleNodes.length - 1];
                if (last) focusNode(last.node.id);
              }
            }}
            className={cn(
              'flex min-h-[32px] w-full items-center gap-1.5 rounded-sm pe-2.5 text-start text-sm transition-colors duration-instant',
              'hover:bg-overlay-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]',
              'disabled:pointer-events-none disabled:opacity-45',
              isSelected ? 'bg-brand-subtle font-medium text-brand-text' : 'text-text-2 hover:text-text',
            )}
          >
            {hasChildren ? (
              <ChevronRight
                className={cn(
                  'h-3.5 w-3.5 shrink-0 text-text-3 transition-transform duration-fast',
                  isExpanded && 'rotate-90',
                )}
                aria-hidden="true"
              />
            ) : (
              <span className="w-3.5 shrink-0" aria-hidden="true" />
            )}
            <span aria-hidden="true" className="inline-flex h-4 w-4 shrink-0 items-center text-text-3">
              {node.icon ?? (hasChildren ? <Folder className="h-4 w-4" /> : <FileText className="h-4 w-4" />)}
            </span>
            <span className="truncate">{node.label}</span>
          </button>
        );
      })}
    </div>
  );
}
