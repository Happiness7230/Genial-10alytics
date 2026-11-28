import * as RadixScrollArea from '@radix-ui/react-scroll-area';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface ScrollAreaProps {
  children: ReactNode;
  orientation?: 'vertical' | 'horizontal' | 'both' | undefined;
  edgeShadows?: boolean | undefined;
  className?: string | undefined;
  viewportClassName?: string | undefined;
}

export function ScrollArea({
  children,
  orientation = 'vertical',
  edgeShadows = true,
  className,
  viewportClassName,
}: ScrollAreaProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [shadows, setShadows] = useState({ top: false, bottom: false });

  const updateShadows = useCallback(() => {
    const el = viewportRef.current;
    if (!el || !edgeShadows) return;
    setShadows({
      top: el.scrollTop > 4,
      bottom: el.scrollTop + el.clientHeight < el.scrollHeight - 4,
    });
  }, [edgeShadows]);

  useEffect(() => {
    updateShadows();
  }, [children, updateShadows]);

  return (
    <RadixScrollArea.Root className={cn('relative overflow-hidden', className)}>
      {edgeShadows && shadows.top ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-4 bg-gradient-to-b from-bg/80 to-transparent"
        />
      ) : null}

      <RadixScrollArea.Viewport
        ref={viewportRef}
        onScroll={updateShadows}
        className={cn('h-full w-full rounded-[inherit]', viewportClassName)}
      >
        {children}
      </RadixScrollArea.Viewport>

      {edgeShadows && shadows.bottom ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-4 bg-gradient-to-t from-bg/80 to-transparent"
        />
      ) : null}

      {(orientation === 'vertical' || orientation === 'both') && (
        <RadixScrollArea.Scrollbar
          orientation="vertical"
          className="flex w-2 touch-none select-none p-0.5 transition-colors"
        >
          <RadixScrollArea.Thumb className="relative flex-1 rounded-full bg-border-strong/70 hover:bg-text-3" />
        </RadixScrollArea.Scrollbar>
      )}

      {(orientation === 'horizontal' || orientation === 'both') && (
        <RadixScrollArea.Scrollbar
          orientation="horizontal"
          className="flex h-2 touch-none select-none flex-col p-0.5 transition-colors"
        >
          <RadixScrollArea.Thumb className="relative flex-1 rounded-full bg-border-strong/70 hover:bg-text-3" />
        </RadixScrollArea.Scrollbar>
      )}

      <RadixScrollArea.Corner />
    </RadixScrollArea.Root>
  );
}
