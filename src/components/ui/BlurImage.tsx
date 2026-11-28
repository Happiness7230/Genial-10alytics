import { decode } from 'blurhash';
import { useEffect, useRef, useState, type ImgHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';
import { safeUrl } from '@/lib/security';

export interface BlurImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src: string;
  alt: string;
  width: number;
  height: number;
  blurhash?: string | undefined;
  aspectRatio?: string | undefined;
  containerClassName?: string | undefined;
}

export function BlurImage({
  src,
  alt,
  width,
  height,
  blurhash,
  aspectRatio,
  loading = 'lazy',
  className,
  containerClassName,
  ...props
}: BlurImageProps) {
  const [loaded, setLoaded] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const verifiedSrc = safeUrl(src);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !blurhash) return;
    try {
      const pixels = decode(blurhash, 32, 32);
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const imageData = ctx.createImageData(32, 32);
      imageData.data.set(pixels);
      ctx.putImageData(imageData, 0, 0);
    } catch {
      // Ignore malformed blurhash; neutral placeholder remains visible
    }
  }, [blurhash]);

  return (
    <div
      className={cn('relative overflow-hidden rounded-lg bg-surface-2', containerClassName)}
      style={{ aspectRatio: aspectRatio ?? `${width} / ${height}` }}
    >
      {blurhash && !loaded ? (
        <canvas
          ref={canvasRef}
          width={32}
          height={32}
          aria-hidden="true"
          className="absolute inset-0 h-full w-full scale-105 object-cover blur-sm"
        />
      ) : null}

      {verifiedSrc ? (
        <img
          src={verifiedSrc}
          alt={alt}
          width={width}
          height={height}
          loading={loading}
          decoding="async"
          onLoad={() => {
            setLoaded(true);
          }}
          className={cn(
            'relative h-full w-full object-cover transition-opacity duration-base ease-out',
            loaded ? 'opacity-100' : 'opacity-0',
            className,
          )}
          {...props}
        />
      ) : null}
    </div>
  );
}
