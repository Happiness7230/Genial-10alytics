import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useCallback, useState, type ReactNode } from 'react';
import { IconButton } from '@/components/ui/IconButton';
import { cn } from '@/lib/cn';

export interface CarouselProps {
  slides: readonly { id: string; content: ReactNode; label?: string }[];
  ariaLabel?: string | undefined;
  className?: string | undefined;
}

export function Carousel({
  slides,
  ariaLabel = 'Image and content carousel',
  className,
}: CarouselProps) {
  const [index, setIndex] = useState(0);
  const count = slides.length;

  const go = useCallback(
    (delta: number) => {
      if (count === 0) return;
      setIndex((prev) => (prev + delta + count) % count);
    },
    [count],
  );

  if (count === 0) return null;

  return (
    <section
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      className={cn('relative overflow-hidden rounded-xl border border-border bg-surface', className)}
    >
      <div
        className="flex transition-transform duration-slow ease-out motion-reduce:transition-none"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {slides.map((slide, idx) => (
          <div
            key={slide.id}
            role="group"
            aria-roledescription="slide"
            aria-label={slide.label ?? `Slide ${idx + 1} of ${count}`}
            aria-hidden={idx !== index}
            className="w-full shrink-0"
          >
            {slide.content}
          </div>
        ))}
      </div>

      {count > 1 ? (
        <>
          <div className="pointer-events-none absolute inset-y-0 inset-x-3 flex items-center justify-between">
            <IconButton
              aria-label="Previous slide"
              variant="secondary"
              size="sm"
              onClick={() => {
                go(-1);
              }}
              className="pointer-events-auto rounded-full shadow-e2"
            >
              <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
            </IconButton>
            <IconButton
              aria-label="Next slide"
              variant="secondary"
              size="sm"
              onClick={() => {
                go(1);
              }}
              className="pointer-events-auto rounded-full shadow-e2"
            >
              <ChevronRight className="h-4 w-4 rtl:rotate-180" />
            </IconButton>
          </div>

          <div className="flex items-center justify-center gap-1.5 py-2.5">
            {slides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                aria-label={`Go to slide ${idx + 1}`}
                aria-current={idx === index ? 'true' : undefined}
                onClick={() => {
                  setIndex(idx);
                }}
                className={cn(
                  'h-1.5 rounded-full transition-all duration-fast',
                  idx === index ? 'w-5 bg-brand' : 'w-1.5 bg-border-strong hover:bg-text-3',
                )}
              />
            ))}
          </div>
        </>
      ) : null}
    </section>
  );
}
