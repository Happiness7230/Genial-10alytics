import { FileText, Folder, Grid2x2, List, Trash2, UploadCloud } from 'lucide-react';
import { useState } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Drawer } from '@/components/ui/Drawer';
import { EmptyState } from '@/components/ui/EmptyState';
import { FileUpload } from '@/components/ui/FileUpload';
import { SegmentedControl } from '@/components/ui/ToggleGroup';
import { useI18n } from '@/hooks/useI18n';
import { sanitizeFilename } from '@/lib/security';
import { notify } from '@/lib/toast';

interface WorkspaceFile {
  id: string;
  name: string;
  folder: 'Design' | 'Invoices' | 'Compliance';
  sizeBytes: number;
  mime: string;
  updatedAt: string;
}

const INITIAL_FILES: WorkspaceFile[] = [
  {
    id: 'file-1',
    name: 'brand-guidelines-v4.pdf',
    folder: 'Design',
    sizeBytes: 2_420_000,
    mime: 'application/pdf',
    updatedAt: '2026-11-26',
  },
  {
    id: 'file-2',
    name: 'soc2-type2-attestation.pdf',
    folder: 'Compliance',
    sizeBytes: 1_180_000,
    mime: 'application/pdf',
    updatedAt: '2026-11-20',
  },
  {
    id: 'file-3',
    name: 'november-receipt.pdf',
    folder: 'Invoices',
    sizeBytes: 194_000,
    mime: 'application/pdf',
    updatedAt: '2026-11-01',
  },
];

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function FileManagerPage() {
  const { formatDate } = useI18n();
  const [files, setFiles] = useState<WorkspaceFile[]>(INITIAL_FILES);
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [folderFilter, setFolderFilter] = useState<'All' | WorkspaceFile['folder']>('All');
  const [uploadOpen, setUploadOpen] = useState(false);

  const visible = files.filter((f) => folderFilter === 'All' || f.folder === folderFilter);

  return (
    <div className="space-y-6">
      <PageHeader
        title="File Manager"
        description="Magic-byte verified uploads with sanitized filenames and per-folder access."
        primaryAction={{
          label: 'Upload',
          icon: <UploadCloud className="h-3.5 w-3.5" />,
          onClick: () => {
            setUploadOpen(true);
          },
        }}
        tabs={
          <SegmentedControl
            ariaLabel="File view mode"
            value={view}
            onValueChange={setView}
            options={[
              { value: 'grid', label: 'Grid', icon: <Grid2x2 className="h-3.5 w-3.5" /> },
              { value: 'list', label: 'List', icon: <List className="h-3.5 w-3.5" /> },
            ]}
          />
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        {(['All', 'Design', 'Compliance', 'Invoices'] as const).map((folder) => (
          <Button
            key={folder}
            type="button"
            size="sm"
            variant={folderFilter === folder ? 'secondary' : 'ghost'}
            leftIcon={<Folder className="h-3.5 w-3.5" />}
            onClick={() => {
              setFolderFilter(folder);
            }}
          >
            {folder}
          </Button>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          variant="no-results"
          title="No files in this folder"
          description="Upload a PNG, JPEG, WebP, or PDF to get started."
          primaryAction={{
            label: 'Upload files',
            onClick: () => {
              setUploadOpen(true);
            },
          }}
        />
      ) : view === 'grid' ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((file) => (
            <Card key={file.id} className="flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-subtle text-brand-text">
                    <FileText className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-text">{file.name}</div>
                    <div className="mt-0.5 font-mono text-caption tabular-nums text-text-3">
                      {formatBytes(file.sizeBytes)} · {formatDate(file.updatedAt)}
                    </div>
                  </div>
                </div>
                <Badge tone="neutral" size="sm">
                  {file.folder}
                </Badge>
              </div>

              <div className="flex justify-end border-t border-border-subtle pt-2">
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  leftIcon={<Trash2 className="h-3.5 w-3.5 text-danger-text" />}
                  onClick={() => {
                    setFiles((prev) => prev.filter((item) => item.id !== file.id));
                    notify.success(`Removed ${file.name}`);
                  }}
                >
                  Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <div className="divide-y divide-border-subtle">
            {visible.map((file) => (
              <div key={file.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <FileText className="h-4 w-4 shrink-0 text-text-3" aria-hidden="true" />
                  <span className="truncate text-sm font-medium text-text">{file.name}</span>
                  <Badge tone="neutral" size="sm">
                    {file.folder}
                  </Badge>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs tabular-nums text-text-3">
                    {formatBytes(file.sizeBytes)}
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setFiles((prev) => prev.filter((item) => item.id !== file.id));
                    }}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Drawer
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        title="Upload workspace files"
        description="Files undergo client-side extension and magic-byte verification before upload."
      >
        <FileUpload
          onFilesChange={(items) => {
            const completed = items.filter((item) => item.status === 'done');
            if (completed.length === 0) return;
            setFiles((prev) => {
              const existingNames = new Set(prev.map((f) => f.name));
              const additions = completed
                .map((c) => ({
                  id: c.id,
                  name: sanitizeFilename(c.sanitizedName),
                  folder: 'Design' as const,
                  sizeBytes: c.size,
                  mime: c.file.type || 'application/octet-stream',
                  updatedAt: new Date().toISOString().slice(0, 10),
                }))
                .filter((a) => !existingNames.has(a.name));
              return [...additions, ...prev];
            });
          }}
        />
      </Drawer>
    </div>
  );
}
