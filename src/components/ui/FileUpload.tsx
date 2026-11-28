import { AlertCircle, FileIcon, RotateCcw, UploadCloud, X } from 'lucide-react';
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { cn } from '@/lib/cn';
import { validateUploadFile } from '@/lib/security';

export interface UploadedFileItem {
  id: string;
  file: File;
  sanitizedName: string;
  size: number;
  previewUrl?: string;
  progress: number;
  status: 'pending' | 'uploading' | 'done' | 'error';
  errorMessage?: string;
}

export interface FileUploadProps {
  id?: string;
  label?: ReactNode;
  helperText?: ReactNode;
  error?: string | undefined;
  accept?: readonly string[];
  maxBytes?: number;
  maxFiles?: number;
  multiple?: boolean;
  disabled?: boolean;
  onFilesChange?: (files: UploadedFileItem[]) => void;
  onUploadFile?: (file: File, onProgress: (pct: number) => void, signal: AbortSignal) => Promise<void>;
  className?: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function FileUpload({
  id,
  label = 'Upload files',
  helperText,
  error,
  accept = ['.png', '.jpg', '.jpeg', '.webp', '.pdf'],
  maxBytes = 5 * 1024 * 1024,
  maxFiles = 5,
  multiple = true,
  disabled = false,
  onFilesChange,
  onUploadFile,
  className,
}: FileUploadProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const dropzoneRef = useRef<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [items, setItems] = useState<UploadedFileItem[]>([]);
  const controllersRef = useRef<Map<string, AbortController>>(new Map());
  const previewUrlsRef = useRef<Set<string>>(new Set());

  const revokeAll = useCallback(() => {
    for (const url of previewUrlsRef.current) {
      URL.revokeObjectURL(url);
    }
    previewUrlsRef.current.clear();
  }, []);

  useEffect(() => {
    const controllers = controllersRef.current;
    return () => {
      for (const ctrl of controllers.values()) {
        ctrl.abort();
      }
      revokeAll();
    };
  }, [revokeAll]);

  const updateItems = useCallback(
    (updater: (prev: UploadedFileItem[]) => UploadedFileItem[]) => {
      setItems((prev) => {
        const next = updater(prev);
        onFilesChange?.(next);
        return next;
      });
    },
    [onFilesChange],
  );

  const runUpload = useCallback(
    async (item: UploadedFileItem) => {
      if (!onUploadFile) {
        updateItems((prev) =>
          prev.map((row) => (row.id === item.id ? { ...row, progress: 100, status: 'done' } : row)),
        );
        return;
      }

      const controller = new AbortController();
      controllersRef.current.set(item.id, controller);
      updateItems((prev) =>
        prev.map((row) => (row.id === item.id ? { ...row, status: 'uploading', progress: 0 } : row)),
      );

      try {
        await onUploadFile(
          item.file,
          (pct) => {
            updateItems((prev) =>
              prev.map((row) => (row.id === item.id ? { ...row, progress: pct } : row)),
            );
          },
          controller.signal,
        );
        updateItems((prev) =>
          prev.map((row) => (row.id === item.id ? { ...row, progress: 100, status: 'done' } : row)),
        );
      } catch {
        if (!controller.signal.aborted) {
          updateItems((prev) =>
            prev.map((row) =>
              row.id === item.id
                ? { ...row, status: 'error', errorMessage: 'Upload failed. Retry or remove.' }
                : row,
            ),
          );
        }
      } finally {
        controllersRef.current.delete(item.id);
      }
    },
    [onUploadFile, updateItems],
  );

  const ingestFiles = useCallback(
    async (fileList: FileList | File[]) => {
      if (disabled) return;
      const incoming = Array.from(fileList).slice(0, Math.max(0, maxFiles - items.length));
      const nextEntries: UploadedFileItem[] = [];

      for (const file of incoming) {
        const validation = await validateUploadFile(file, {
          maxBytes,
          acceptedTypes: accept,
        });
        const entryId = `${validation.sanitizedName}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        let previewUrl: string | undefined;
        if (validation.valid && file.type.startsWith('image/')) {
          previewUrl = URL.createObjectURL(file);
          previewUrlsRef.current.add(previewUrl);
        }

        const item: UploadedFileItem = {
          id: entryId,
          file,
          sanitizedName: validation.sanitizedName,
          size: file.size,
          progress: validation.valid ? 0 : 0,
          status: validation.valid ? 'pending' : 'error',
          ...(previewUrl ? { previewUrl } : {}),
          ...(validation.reason ? { errorMessage: validation.reason } : {}),
        };
        nextEntries.push(item);
      }

      updateItems((prev) => [...prev, ...nextEntries]);

      for (const entry of nextEntries) {
        if (entry.status === 'pending') {
          void runUpload(entry);
        }
      }
    },
    [accept, disabled, items.length, maxBytes, maxFiles, runUpload, updateItems],
  );

  const removeItem = (itemId: string) => {
    controllersRef.current.get(itemId)?.abort();
    controllersRef.current.delete(itemId);
    updateItems((prev) => {
      const target = prev.find((row) => row.id === itemId);
      if (target?.previewUrl) {
        URL.revokeObjectURL(target.previewUrl);
        previewUrlsRef.current.delete(target.previewUrl);
      }
      return prev.filter((row) => row.id !== itemId);
    });
  };

  useEffect(() => {
    const node = dropzoneRef.current;
    if (!node) return;

    const handleDragOver = (event: DragEvent) => {
      event.preventDefault();
      if (!disabled) setDragging(true);
    };
    const handleDragLeave = () => {
      setDragging(false);
    };
    const handleDrop = (event: DragEvent) => {
      event.preventDefault();
      setDragging(false);
      if (event.dataTransfer && event.dataTransfer.files.length > 0) {
        void ingestFiles(event.dataTransfer.files);
      }
    };
    const handlePaste = (event: ClipboardEvent) => {
      if (event.clipboardData && event.clipboardData.files.length > 0) {
        void ingestFiles(event.clipboardData.files);
      }
    };

    node.addEventListener('dragover', handleDragOver);
    node.addEventListener('dragleave', handleDragLeave);
    node.addEventListener('drop', handleDrop);
    node.addEventListener('paste', handlePaste);
    return () => {
      node.removeEventListener('dragover', handleDragOver);
      node.removeEventListener('dragleave', handleDragLeave);
      node.removeEventListener('drop', handleDrop);
      node.removeEventListener('paste', handlePaste);
    };
  }, [disabled, ingestFiles]);

  return (
    <Field
      id={id ?? inputId}
      label={label}
      helperText={
        helperText ??
        `Accepted: ${accept.join(', ')} · Max ${formatBytes(maxBytes)} per file. Server-side malware scanning still required.`
      }
      error={error}
      disabled={disabled}
      className={className}
    >
      {({ id: controlId, describedBy }) => (
        <div className="space-y-3">
          <div
            ref={dropzoneRef}
            className={cn(
              'flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-6 text-center transition-[transform,border-color,background-color] duration-fast ease-out',
              dragging
                ? 'scale-[1.01] border-solid border-brand bg-brand-subtle'
                : 'border-border bg-surface hover:border-border-strong',
              disabled && 'pointer-events-none opacity-60',
            )}
          >
            <input
              ref={inputRef}
              id={controlId}
              type="file"
              accept={accept.join(',')}
              multiple={multiple}
              disabled={disabled}
              aria-describedby={describedBy}
              onChange={(event) => {
                if (event.target.files && event.target.files.length > 0) {
                  void ingestFiles(event.target.files);
                  event.target.value = '';
                }
              }}
              className="sr-only"
            />
            <UploadCloud
              className={cn('h-7 w-7 text-text-3 transition-transform', dragging && '-translate-y-0.5 text-brand-text')}
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <div className="space-y-0.5">
              <p className="text-sm font-medium text-text">
                Drop files here or paste from clipboard
              </p>
              <p className="text-xs text-text-3">Up to {maxFiles} files</p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              disabled={disabled || items.length >= maxFiles}
              onClick={() => inputRef.current?.click()}
            >
              Browse files
            </Button>
          </div>

          {items.length > 0 ? (
            <ul className="space-y-2">
              {items.map((item) => (
                <li
                  key={item.id}
                  className={cn(
                    'flex items-center gap-3 rounded-lg border bg-surface p-2.5 shadow-e1',
                    item.status === 'error' ? 'border-danger-border bg-danger-subtle/40' : 'border-border',
                  )}
                >
                  {item.previewUrl ? (
                    <img
                      src={item.previewUrl}
                      alt={item.sanitizedName}
                      className="h-10 w-10 shrink-0 rounded-sm border border-border object-cover"
                    />
                  ) : (
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-surface-2 text-text-3">
                      <FileIcon className="h-4 w-4" aria-hidden="true" />
                    </span>
                  )}

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-medium text-text">
                        {item.sanitizedName}
                      </span>
                      <span className="shrink-0 font-mono text-caption tabular-nums text-text-3">
                        {formatBytes(item.size)}
                      </span>
                    </div>

                    {item.status === 'error' && item.errorMessage ? (
                      <p className="flex items-center gap-1 text-xs text-danger-text">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{item.errorMessage}</span>
                      </p>
                    ) : (
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-3">
                        <div
                          className={cn(
                            'h-full rounded-full transition-[width] duration-fast',
                            item.status === 'done' ? 'bg-success-solid' : 'bg-brand',
                          )}
                          style={{ width: `${item.progress}%` }}
                        />
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    {item.status === 'error' && onUploadFile ? (
                      <button
                        type="button"
                        aria-label={`Retry ${item.sanitizedName}`}
                        onClick={() => {
                          void runUpload(item);
                        }}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-sm text-text-2 hover:bg-overlay-hover hover:text-text"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    ) : null}
                    <button
                      type="button"
                      aria-label={`Remove ${item.sanitizedName}`}
                      onClick={() => {
                        removeItem(item.id);
                      }}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-sm text-text-3 hover:bg-overlay-hover hover:text-text"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      )}
    </Field>
  );
}
