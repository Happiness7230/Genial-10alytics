import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface SplitPaneProps {
  first: ReactNode;
  second: ReactNode;
  orientation?: 'horizontal' | 'vertical' | undefined;
  defaultRatio?: number | undefined;
  minRatio?: number | undefined;
  maxRatio?: number | undefined;
  storageKey?: string | undefined;
  className?: string | undefined;
}

export function SplitPane({
  first,
  second,
  orientation = 'horizontal',
  defaultRatio = 50,
  minRatio = 20,
  maxRatio = 80,
  storageKey,
  className,
}: SplitPaneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const [ratio, setRatio] = useState<number>(() => {
    if (storageKey && typeof window !== 'undefined') {
      const saved = Number.parseFloat(window.localStorage.getItem(storageKey) ?? '');
      if (!Number.isNaN(saved) && saved >= minRatio && saved <= maxRatio) {
        return saved;
      }
    }
    return defaultRatio;
  });

  const commitRatio = useCallback(
    (next: number) => {
      const clamped = Math.min(maxRatio, Math.max(minRatio, Math.round(next * 10) / 10));
      setRatio(clamped);
      if (storageKey && typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(storageKey, String(clamped));
        } catch {
          // ignore storage quota errors
        }
      }
    },
    [maxRatio, minRatio, storageKey],
  );

  useEffect(() => {
    if (!dragging) return;

    const handleMove = (event: PointerEvent) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const pct =
        orientation === 'horizontal'
          ? ((event.clientX - rect.left) / rect.width) * 100
          : ((event.clientY - rect.top) / rect.height) * 100;
      commitRatio(pct);
    };

    const handleUp = () => {
      setDragging(false);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  }, [commitRatio, dragging, orientation]);

  const isHorizontal = orientation === 'horizontal';

  return (
    <div
      ref={containerRef}
      className={cn(
        'flex overflow-hidden rounded-xl border border-border bg-surface',
        isHorizontal ? 'flex-row' : 'flex-col',
        dragging && 'select-none',
        className,
      )}
    >
      <div
        className="min-h-0 min-w-0 overflow-auto"
        style={isHorizontal ? { width: `${ratio}%` } : { height: `${ratio}%` }}
      >
        {first}
      </div>

      <div
        role="slider"
        tabIndex={0}
        aria-orientation={isHorizontal ? 'vertical' : 'horizontal'}
        aria-valuenow={Math.round(ratio)}
        aria-valuemin={minRatio}
        aria-valuemax={maxRatio}
        aria-label="Resize split pane"
        onPointerDown={() => {
          setDragging(true);
        }}
        onKeyDown={(event) => {
          const step = event.shiftKey ? 10 : 2;
          if (
            (isHorizontal && event.key === 'ArrowLeft') ||
            (!isHorizontal && event.key === 'ArrowUp')
          ) {
            event.preventDefault();
            commitRatio(ratio - step);
          } else if (
            (isHorizontal && event.key === 'ArrowRight') ||
            (!isHorizontal && event.key === 'ArrowDown')
          ) {
            event.preventDefault();
            commitRatio(ratio + step);
          } else if (event.key === 'Home') {
            event.preventDefault();
            commitRatio(minRatio);
          } else if (event.key === 'End') {
            event.preventDefault();
            commitRatio(maxRatio);
          }
        }}
        className={cn(
          'relative shrink-0 bg-border transition-colors hover:bg-brand focus-visible:bg-brand focus-visible:outline-none',
          isHorizontal ? 'w-1 cursor-col-resize' : 'h-1 cursor-row-resize',
        )}
      />

      <div className="min-h-0 min-w-0 flex-1 overflow-auto">{second}</div>
    </div>
  );
}
