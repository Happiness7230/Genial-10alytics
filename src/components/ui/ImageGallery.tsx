import * as RadixDialog from '@radix-ui/react-dialog';
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';
import { useCallback, useState } from 'react';
import { IconButton } from '@/components/ui/IconButton';
import { cn } from '@/lib/cn';
import { safeUrl } from '@/lib/security';

export interface GalleryImage {
  id: string;
  src: string;
  alt: string;
  caption?: string | undefined;
}

export interface ImageGalleryProps {
  images: readonly GalleryImage[];
  columns?: 2 | 3 | 4 | undefined;
  className?: string | undefined;
}

export function ImageGallery({
  images,
  columns = 3,
  className,
}: ImageGalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [zoomed, setZoomed] = useState(false);

  const count = images.length;
  const activeImage = activeIndex !== null ? images[activeIndex] : null;

  const step = useCallback(
    (delta: number) => {
      setZoomed(false);
      setActiveIndex((prev) => {
        if (prev === null || count === 0) return null;
        return (prev + delta + count) % count;
      });
    },
    [count],
  );

  return (
    <>
      <div
        className={cn(
          'grid gap-3',
          columns === 2 && 'grid-cols-1 sm:grid-cols-2',
          columns === 3 && 'grid-cols-2 md:grid-cols-3',
          columns === 4 && 'grid-cols-2 md:grid-cols-4',
          className,
        )}
      >
        {images.map((image, idx) => {
          const safeSrc = safeUrl(image.src);
          if (!safeSrc) return null;
          return (
            <button
              key={image.id}
              type="button"
              onClick={() => {
                setZoomed(false);
                setActiveIndex(idx);
              }}
              aria-label={`Open ${image.alt} in lightbox`}
              className="group relative aspect-[4/3] overflow-hidden rounded-lg border border-border bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]"
            >
              <img
                src={safeSrc}
                alt={image.alt}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-base ease-out group-hover:scale-[1.02] motion-reduce:group-hover:scale-100"
              />
            </button>
          );
        })}
      </div>

      <RadixDialog.Root
        open={activeIndex !== null}
        onOpenChange={(open) => {
          if (!open) {
            setActiveIndex(null);
            setZoomed(false);
          }
        }}
      >
        <RadixDialog.Portal>
          <RadixDialog.Overlay className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs" />
          <RadixDialog.Content
            onKeyDown={(event) => {
              if (event.key === 'ArrowLeft') {
                event.preventDefault();
                step(-1);
              } else if (event.key === 'ArrowRight') {
                event.preventDefault();
                step(1);
              }
            }}
            className="fixed inset-4 z-50 flex flex-col justify-between rounded-2xl border border-white/10 bg-neutral-950/95 p-4 text-white shadow-e5 focus:outline-none"
          >
            <div className="flex items-center justify-between gap-4">
              <RadixDialog.Title className="truncate text-sm font-medium text-white">
                {activeImage?.caption ?? activeImage?.alt ?? 'Image preview'}
              </RadixDialog.Title>
              <div className="flex items-center gap-1.5">
                <IconButton
                  aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setZoomed((z) => !z);
                  }}
                  className="text-white hover:bg-white/10 hover:text-white"
                >
                  {zoomed ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
                </IconButton>
                <RadixDialog.Close asChild>
                  <IconButton
                    aria-label="Close lightbox"
                    variant="ghost"
                    size="sm"
                    className="text-white hover:bg-white/10 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </IconButton>
                </RadixDialog.Close>
              </div>
            </div>

            <div className="relative my-3 flex min-h-0 flex-1 items-center justify-center overflow-auto">
              {activeImage && safeUrl(activeImage.src) ? (
                <img
                  src={safeUrl(activeImage.src) ?? ''}
                  alt={activeImage.alt}
                  className={cn(
                    'max-h-full max-w-full rounded-md object-contain transition-transform duration-base',
                    zoomed ? 'scale-150 cursor-zoom-out' : 'scale-100 cursor-zoom-in',
                  )}
                />
              ) : null}
            </div>

            <div className="flex items-center justify-between">
              <span className="font-mono text-xs tabular-nums text-white/70">
                {(activeIndex ?? 0) + 1} / {count}
              </span>
              {count > 1 ? (
                <div className="flex items-center gap-2">
                  <IconButton
                    aria-label="Previous image"
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      step(-1);
                    }}
                  >
                    <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
                  </IconButton>
                  <IconButton
                    aria-label="Next image"
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      step(1);
                    }}
                  >
                    <ChevronRight className="h-4 w-4 rtl:rotate-180" />
                  </IconButton>
                </div>
              ) : null}
            </div>
          </RadixDialog.Content>
        </RadixDialog.Portal>
      </RadixDialog.Root>
    </>
  );
}
