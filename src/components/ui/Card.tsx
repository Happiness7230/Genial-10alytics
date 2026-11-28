import { useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import { useIsCoarsePointer } from '@/hooks/useMediaQuery';
import { cn } from '@/lib/cn';
import { prefersReducedMotion } from '@/lib/motion';

export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

const PADDING_CLASSES: Record<CardPadding, string> = {
  none: 'p-0',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6',
};

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padding?: CardPadding | undefined;
  interactive?: boolean | undefined;
  spotlight?: boolean | undefined;
  featured?: boolean | undefined;
  children: ReactNode;
}

export function Card({
  padding = 'md',
  interactive = false,
  spotlight = false,
  featured = false,
  className,
  children,
  ...props
}: CardProps) {
  const isCoarse = useIsCoarsePointer();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [spot, setSpot] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  const spotlightEnabled = spotlight && !isCoarse && !prefersReducedMotion();

  useEffect(() => {
    const node = cardRef.current;
    if (!node || !spotlightEnabled) return;

    const handleMove = (event: MouseEvent) => {
      const rect = node.getBoundingClientRect();
      setSpot({
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
        active: true,
      });
    };

    const handleLeave = () => {
      setSpot((prev) => (prev.active ? { ...prev, active: false } : prev));
    };

    node.addEventListener('mousemove', handleMove);
    node.addEventListener('mouseleave', handleLeave);
    return () => {
      node.removeEventListener('mousemove', handleMove);
      node.removeEventListener('mouseleave', handleLeave);
    };
  }, [spotlightEnabled]);

  return (
    <div
      ref={cardRef}
      className={cn(
        '@container relative overflow-hidden rounded-xl border border-border bg-surface shadow-e1',
        PADDING_CLASSES[padding],
        interactive &&
          'transition-[box-shadow,border-color,transform] duration-fast ease-out hover:border-border-strong hover:shadow-e2',
        featured && 'gradient-hairline-border',
        className,
      )}
      {...props}
    >
      {spotlightEnabled && spot.active ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-fast"
          style={{
            background: `radial-gradient(280px circle at ${spot.x}px ${spot.y}px, color-mix(in oklch, var(--brand-500) 9%, transparent), transparent 70%)`,
          }}
        />
      ) : null}
      <div className="relative z-[1]">{children}</div>
    </div>
  );
}

export function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('mb-4 flex flex-col gap-1', className)} {...props} />;
}

export function CardTitle({ className, children, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3 className={cn('text-md font-semibold tracking-tight text-text', className)} {...props}>
      {children}
    </h3>
  );
}

export function CardDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn('text-sm text-text-3', className)} {...props} />;
}

export function CardContent({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('text-sm text-text-2', className)} {...props} />;
}

export function CardFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-4', className)}
      {...props}
    />
  );
}
