import { LocateFixed, MapPin, Minus, Plus, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { IconButton } from '@/components/ui/IconButton';
import { Input } from '@/components/ui/Input';
import { cn } from '@/lib/cn';

export interface MapMarker {
  id: string;
  label: string;
  lat: number;
  lng: number;
  category?: string | undefined;
  metric?: string | undefined;
  tone?: 'brand' | 'success' | 'warning' | 'danger' | undefined;
}

export interface MapViewProps {
  markers: readonly MapMarker[];
  selectedId?: string | undefined;
  onSelectMarker?: ((marker: MapMarker) => void) | undefined;
  height?: number | undefined;
  searchable?: boolean | undefined;
  className?: string | undefined;
}

const VIEW_WIDTH = 720;
const VIEW_HEIGHT = 360;

function projectLatLng(lat: number, lng: number): { x: number; y: number } {
  const clampedLat = Math.max(-80, Math.min(80, lat));
  const clampedLng = Math.max(-180, Math.min(180, lng));
  const x = ((clampedLng + 180) / 360) * VIEW_WIDTH;
  const y = ((90 - clampedLat) / 180) * VIEW_HEIGHT;
  return { x, y };
}

const MARKER_TONE_FILL: Record<NonNullable<MapMarker['tone']>, string> = {
  brand: 'var(--brand-500)',
  success: 'var(--success-solid)',
  warning: 'var(--warning-solid)',
  danger: 'var(--danger-solid)',
};

// Simplified stylized continent outlines (CSP-strict, zero external tile requests)
const LANDMASS_PATHS = [
  'M85,82 L152,70 L204,96 L186,154 L145,165 L108,136 Z', // North America
  'M178,186 L222,196 L236,245 L208,302 L184,290 L172,226 Z', // South America
  'M330,78 L398,74 L416,118 L368,128 L334,114 Z', // Europe
  'M334,136 L402,138 L428,202 L386,274 L350,256 L326,184 Z', // Africa
  'M414,76 L584,78 L610,148 L544,178 L452,162 L416,120 Z', // Asia
  'M542,228 L612,232 L624,282 L564,292 L538,256 Z', // Oceania
] as const;

export function MapView({
  markers,
  selectedId: controlledSelectedId,
  onSelectMarker,
  height = 360,
  searchable = true,
  className,
}: MapViewProps) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [query, setQuery] = useState('');
  const [internalSelectedId, setInternalSelectedId] = useState<string | null>(null);
  const [dragOrigin, setDragOrigin] = useState<{ x: number; y: number } | null>(null);

  const selectedId = controlledSelectedId ?? internalSelectedId;

  const filteredMarkers = useMemo(() => {
    const clean = query.trim().toLowerCase();
    if (!clean) return markers;
    return markers.filter(
      (m) =>
        m.label.toLowerCase().includes(clean) ||
        (m.category?.toLowerCase().includes(clean) ?? false),
    );
  }, [markers, query]);

  const activeMarker = filteredMarkers.find((m) => m.id === selectedId) ?? null;

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  return (
    <section
      aria-label="Interactive regional map"
      className={cn(
        'relative overflow-hidden rounded-xl border border-border bg-surface shadow-e1',
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-brand-text" aria-hidden="true" />
          <span className="text-xs font-semibold text-text">Regions</span>
          <Badge tone="neutral" size="sm" className="tabular-nums">
            {filteredMarkers.length}
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          {searchable ? (
            <div className="w-44 sm:w-56">
              <Input
                size="sm"
                aria-label="Filter map markers"
                placeholder="Filter locations..."
                value={query}
                prefix={<Search className="h-3.5 w-3.5" />}
                clearable
                onClear={() => {
                  setQuery('');
                }}
                onChange={(e) => {
                  setQuery(e.target.value);
                }}
              />
            </div>
          ) : null}

          <div className="flex items-center gap-1">
            <IconButton
              size="sm"
              variant="secondary"
              aria-label="Zoom out"
              disabled={zoom <= 1}
              onClick={() => {
                setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))));
              }}
            >
              <Minus className="h-3.5 w-3.5" />
            </IconButton>
            <IconButton
              size="sm"
              variant="secondary"
              aria-label="Zoom in"
              disabled={zoom >= 3}
              onClick={() => {
                setZoom((z) => Math.min(3, Number((z + 0.5).toFixed(1))));
              }}
            >
              <Plus className="h-3.5 w-3.5" />
            </IconButton>
            <IconButton size="sm" variant="secondary" aria-label="Reset map view" onClick={resetView}>
              <LocateFixed className="h-3.5 w-3.5" />
            </IconButton>
          </div>
        </div>
      </div>

      <div
        style={{ height }}
        className="relative select-none overflow-hidden bg-surface-2"
        onPointerDown={(e) => {
          setDragOrigin({ x: e.clientX - pan.x, y: e.clientY - pan.y });
        }}
        onPointerMove={(e) => {
          if (!dragOrigin) return;
          setPan({ x: e.clientX - dragOrigin.x, y: e.clientY - dragOrigin.y });
        }}
        onPointerUp={() => {
          setDragOrigin(null);
        }}
        onPointerLeave={() => {
          setDragOrigin(null);
        }}
      >
        <svg
          viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
          className="h-full w-full cursor-grab active:cursor-grabbing"
          role="img"
          aria-label="World map with plotted location markers"
        >
          <g
            transform={`translate(${VIEW_WIDTH / 2 + pan.x}, ${VIEW_HEIGHT / 2 + pan.y}) scale(${zoom}) translate(${-VIEW_WIDTH / 2}, ${-VIEW_HEIGHT / 2})`}
          >
            {/* Subtle coordinate graticule */}
            {[60, 120, 180, 240, 300].map((y) => (
              <line
                key={`lat-${y}`}
                x1={0}
                y1={y}
                x2={VIEW_WIDTH}
                y2={y}
                stroke="var(--border-subtle)"
                strokeWidth={0.75}
              />
            ))}
            {[120, 240, 360, 480, 600].map((x) => (
              <line
                key={`lng-${x}`}
                x1={x}
                y1={0}
                x2={x}
                y2={VIEW_HEIGHT}
                stroke="var(--border-subtle)"
                strokeWidth={0.75}
              />
            ))}

            {LANDMASS_PATHS.map((d, idx) => (
              <path
                key={idx}
                d={d}
                fill="var(--surface)"
                stroke="var(--border)"
                strokeWidth={1 / zoom}
              />
            ))}

            {filteredMarkers.map((marker) => {
              const { x, y } = projectLatLng(marker.lat, marker.lng);
              const isSelected = marker.id === selectedId;
              const fill = MARKER_TONE_FILL[marker.tone ?? 'brand'];

              return (
                <g
                  key={marker.id}
                  transform={`translate(${x}, ${y}) scale(${1 / zoom})`}
                  role="button"
                  tabIndex={0}
                  aria-label={`${marker.label}${marker.metric ? `, ${marker.metric}` : ''}`}
                  aria-pressed={isSelected}
                  onClick={(e) => {
                    e.stopPropagation();
                    setInternalSelectedId(marker.id);
                    onSelectMarker?.(marker);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setInternalSelectedId(marker.id);
                      onSelectMarker?.(marker);
                    }
                  }}
                  className="cursor-pointer focus:outline-none"
                >
                  <circle r={isSelected ? 11 : 8} fill={fill} fillOpacity={0.22} />
                  <circle
                    r={isSelected ? 5.5 : 4.25}
                    fill={fill}
                    stroke="var(--surface)"
                    strokeWidth={1.5}
                  />
                </g>
              );
            })}
          </g>
        </svg>

        {activeMarker ? (
          <div className="absolute bottom-3 start-3 z-10 max-w-xs rounded-lg border border-border bg-surface/95 p-3 shadow-e3 backdrop-blur-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-text">{activeMarker.label}</div>
                <div className="mt-0.5 font-mono text-caption tabular-nums text-text-3">
                  {activeMarker.lat.toFixed(2)}, {activeMarker.lng.toFixed(2)}
                </div>
              </div>
              {activeMarker.metric ? (
                <Badge tone={activeMarker.tone ?? 'brand'} size="sm" className="tabular-nums">
                  {activeMarker.metric}
                </Badge>
              ) : null}
            </div>
            {activeMarker.category ? (
              <p className="mt-1 text-caption text-text-2">{activeMarker.category}</p>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
