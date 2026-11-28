import { Pause, Play } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface MarqueeProps {
  children: ReactNode;
  speedSeconds?: number | undefined;
  pauseOnHover?: boolean | undefined;
  showPauseControl?: boolean | undefined;
  className?: string | undefined;
}

export function Marquee({
  children,
  speedSeconds = 24,
  pauseOnHover = true,
  showPauseControl = true,
  className,
}: MarqueeProps) {
  const [paused, setPaused] = useState(false);

  return (
    <div
      className={cn(
        'group relative flex items-center overflow-hidden rounded-xl border border-border bg-surface py-3',
        className,
      )}
    >
      <div
        className={cn(
          'flex min-w-full shrink-0 items-center gap-6 px-3 motion-reduce:flex-wrap motion-reduce:animate-none',
          pauseOnHover && 'group-hover:[animation-play-state:paused]',
        )}
        style={{
          animation: paused ? 'none' : `genial-marquee ${speedSeconds}s linear infinite`,
        }}
      >
        {children}
      </div>

      <div
        aria-hidden="true"
        className={cn(
          'flex min-w-full shrink-0 items-center gap-6 px-3 motion-reduce:hidden',
          pauseOnHover && 'group-hover:[animation-play-state:paused]',
        )}
        style={{
          animation: paused ? 'none' : `genial-marquee ${speedSeconds}s linear infinite`,
        }}
      >
        {children}
      </div>

      {showPauseControl ? (
        <button
          type="button"
          aria-label={paused ? 'Resume marquee' : 'Pause marquee'}
          aria-pressed={paused}
          onClick={() => {
            setPaused((p) => !p);
          }}
          className="absolute end-2 top-1/2 z-10 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md border border-border bg-surface/90 text-text-2 shadow-e1 transition-colors hover:bg-surface-2 hover:text-text motion-reduce:hidden"
        >
          {paused ? (
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      ) : null}

      <style>{`
        @keyframes genial-marquee {
          from { transform: translateX(0%); }
          to { transform: translateX(-100%); }
        }
      `}</style>
    </div>
  );
}
