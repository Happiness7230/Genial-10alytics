import { useCallback, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Slider } from '@/components/ui/Slider';
import { cn } from '@/lib/cn';
import { safeUrl } from '@/lib/security';

export interface ImageCropperProps {
  src: string;
  aspectRatio?: number | undefined;
  outputSize?: number | undefined;
  onCrop: (blob: Blob) => void;
  onCancel?: (() => void) | undefined;
  className?: string | undefined;
}

export function ImageCropper({
  src,
  aspectRatio = 1,
  outputSize = 512,
  onCrop,
  onCancel,
  className,
}: ImageCropperProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, origX: 0, origY: 0 });

  const verifiedSrc = safeUrl(src);

  const handleApplyCrop = useCallback(() => {
    const img = imgRef.current;
    if (!img) return;
    const canvas = document.createElement('canvas');
    const outW = outputSize;
    const outH = Math.round(outputSize / aspectRatio);
    canvas.width = outW;
    canvas.height = outH;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Drawing to canvas naturally strips all EXIF/GPS metadata
    const natW = img.naturalWidth || outW;
    const natH = img.naturalHeight || outH;
    const baseScale = Math.max(outW / natW, outH / natH) * zoom;
    const drawW = natW * baseScale;
    const drawH = natH * baseScale;
    const drawX = (outW - drawW) / 2 + offset.x;
    const drawY = (outH - drawH) / 2 + offset.y;

    ctx.drawImage(img, drawX, drawY, drawW, drawH);
    canvas.toBlob(
      (blob) => {
        if (blob) onCrop(blob);
      },
      'image/png',
      0.92,
    );
  }, [aspectRatio, offset.x, offset.y, onCrop, outputSize, zoom]);

  return (
    <div className={cn('space-y-4 rounded-xl border border-border bg-surface p-4 shadow-e1', className)}>
      <div
        role="application"
        aria-label="Image crop preview"
        onPointerDown={(e) => {
          setDragging(true);
          dragStart.current = { x: e.clientX, y: e.clientY, origX: offset.x, origY: offset.y };
        }}
        onPointerMove={(e) => {
          if (!dragging) return;
          setOffset({
            x: dragStart.current.origX + (e.clientX - dragStart.current.x),
            y: dragStart.current.origY + (e.clientY - dragStart.current.y),
          });
        }}
        onPointerUp={() => {
          setDragging(false);
        }}
        onPointerLeave={() => {
          setDragging(false);
        }}
        style={{ aspectRatio: String(aspectRatio) }}
        className="relative mx-auto w-full max-w-[320px] cursor-grab overflow-hidden rounded-lg border border-border bg-surface-3 active:cursor-grabbing"
      >
        {verifiedSrc ? (
          <img
            ref={imgRef}
            src={verifiedSrc}
            alt="Crop target"
            draggable={false}
            style={{
              transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
            }}
            className="h-full w-full select-none object-cover"
          />
        ) : null}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/40"
        />
      </div>

      <Slider
        label="Zoom"
        value={[Math.round(zoom * 100)]}
        min={100}
        max={300}
        step={5}
        formatValue={(v) => `${v}%`}
        onValueChange={(vals) => {
          const next = vals[0];
          if (next !== undefined) setZoom(next / 100);
        }}
      />

      <div className="flex justify-end gap-2">
        {onCancel ? (
          <Button variant="secondary" size="sm" onClick={onCancel}>
            Cancel
          </Button>
        ) : null}
        <Button variant="primary" size="sm" onClick={handleApplyCrop}>
          Apply crop
        </Button>
      </div>
    </div>
  );
}
