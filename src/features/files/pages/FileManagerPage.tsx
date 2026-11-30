import {
  CheckCircle2,
  Database,
  FileSpreadsheet,
  FileText,
  Folder,
  Grid2x2,
  List,
  RotateCcw,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { useState } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { SegmentedControl } from '@/components/ui/ToggleGroup';
import { useI18n } from '@/hooks/useI18n';
import { notify } from '@/lib/toast';
import { ConnectHealthCsvModal } from '../components/ConnectHealthCsvModal';
import type { HealthCsvValidationResult } from '../utils/healthCsvParser';

interface DatasetFile {
  id: string;
  name: string;
  folder: 'Benchmarks' | 'Regional CSVs' | 'Methodology';
  sizeBytes: number;
  updatedAt: string;
  rowCount?: number;
  validation?: HealthCsvValidationResult;
}

const INITIAL_FILES: DatasetFile[] = [
  {
    id: 'ds-uk-eu',
    name: 'uk-eu-capacity-benchmark-2018-2024.csv',
    folder: 'Benchmarks',
    sizeBytes: 2_420_000,
    updatedAt: '2026-11-28',
    rowCount: 5936,
  },
  {
    id: 'ds-workforce',
    name: 'workforce-burnout-survey-1484.csv',
    folder: 'Benchmarks',
    sizeBytes: 1_180_000,
    updatedAt: '2026-11-26',
    rowCount: 1484,
  },
  {
    id: 'ds-methodology',
    name: 'waste-risk-zscore-methodology.pdf',
    folder: 'Methodology',
    sizeBytes: 420_000,
    updatedAt: '2026-11-20',
  },
];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function FileManagerPage() {
  const { formatDate } = useI18n();
  const [files, setFiles] = useState<DatasetFile[]>(INITIAL_FILES);
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [folderFilter, setFolderFilter] = useState<'All' | DatasetFile['folder']>('All');
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [connectedPreview, setConnectedPreview] = useState<HealthCsvValidationResult | null>(null);

  const visible = files.filter((f) => folderFilter === 'All' || f.folder === folderFilter);

  const handleConnectDataset = (result: HealthCsvValidationResult, sizeBytes: number) => {
    const newEntry: DatasetFile = {
      id: `ds-custom-${Date.now()}`,
      name: result.fileName,
      folder: 'Regional CSVs',
      sizeBytes: Math.max(sizeBytes, 512),
      updatedAt: new Date().toISOString().slice(0, 10),
      rowCount: result.rowCount,
      validation: result,
    };

    setFiles((prev) => [newEntry, ...prev.filter((f) => f.name !== result.fileName)]);
    setConnectedPreview(result);
    notify.success(`Validated & connected preview for ${result.fileName} (${result.rowCount} rows)`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Health Authority Datasets & Files"
        description="Connect any regional hospital network or Ministry of Health CSV (ICU %, ED 4-hr %, Vacancy %, Length of Stay, Spend) to validate 3-screen Compass readiness."
        primaryAction={{
          label: 'Connect / Upload Health Authority CSV',
          icon: <UploadCloud className="h-3.5 w-3.5" />,
          onClick: () => {
            setImportModalOpen(true);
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

      {/* Active Dataset Switcher & Scalability Proof Banner */}
      <Card padding="md" className="border-brand-border/60 bg-surface space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-subtle text-brand-text">
              <Database className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-text">
                  {connectedPreview
                    ? `Connected Dataset Preview: ${connectedPreview.fileName}`
                    : 'Active Benchmark: UK & EU Compass (5,936 rows)'}
                </span>
                <Badge tone={connectedPreview ? 'brand' : 'success'} size="sm">
                  {connectedPreview
                    ? `${connectedPreview.rowCount} rows · ${connectedPreview.summary?.regionsCount ?? 1} network(s)`
                    : 'Preloaded Benchmark'}
                </Badge>
              </div>
              <p className="text-xs text-text-2">
                {connectedPreview
                  ? 'Schema validated across all 5 required Compass columns. Main 3-screen UK/EU benchmark charts remain preserved.'
                  : 'Upload a regional Health Authority CSV to validate schema compatibility and preview computed Compass KPIs.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {connectedPreview ? (
              <Button
                type="button"
                size="sm"
                variant="secondary"
                leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                onClick={() => {
                  setConnectedPreview(null);
                  notify.success('Switched active preview back to UK & EU Benchmark');
                }}
              >
                Reset to UK/EU Benchmark
              </Button>
            ) : (
              <Button
                type="button"
                size="sm"
                variant="secondary"
                leftIcon={<UploadCloud className="h-3.5 w-3.5" />}
                onClick={() => {
                  setImportModalOpen(true);
                }}
              >
                Import CSV
              </Button>
            )}
          </div>
        </div>

        {/* Live Preview Summary when a regional CSV is connected */}
        {connectedPreview?.summary ? (
          <div className="space-y-3 border-t border-border-subtle pt-3">
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              <div className="rounded-lg border border-border-subtle bg-surface-2/60 p-2.5">
                <p className="text-[11px] text-text-3">Mean ICU %</p>
                <p className="font-mono text-base font-bold text-text">
                  {connectedPreview.summary.meanIcuPct}%
                </p>
              </div>
              <div className="rounded-lg border border-border-subtle bg-surface-2/60 p-2.5">
                <p className="text-[11px] text-text-3">Mean ED 4-hr %</p>
                <p className="font-mono text-base font-bold text-text">
                  {connectedPreview.summary.meanEd4hrPct}%
                </p>
              </div>
              <div className="rounded-lg border border-border-subtle bg-surface-2/60 p-2.5">
                <p className="text-[11px] text-text-3">Mean Vacancy %</p>
                <p className="font-mono text-base font-bold text-text">
                  {connectedPreview.summary.meanVacancyPct}%
                </p>
              </div>
              <div className="rounded-lg border border-border-subtle bg-surface-2/60 p-2.5">
                <p className="text-[11px] text-text-3">Mean Length of Stay</p>
                <p className="font-mono text-base font-bold text-text">
                  {connectedPreview.summary.meanLosDays} days
                </p>
              </div>
              <div className="rounded-lg border border-border-subtle bg-surface-2/60 p-2.5">
                <p className="text-[11px] text-text-3">Mean Per-Capita Spend</p>
                <p className="font-mono text-base font-bold text-text">
                  ${connectedPreview.summary.meanSpend.toLocaleString()}
                </p>
              </div>
            </div>

            <div className="overflow-auto rounded-lg border border-border-subtle">
              <table className="w-full border-collapse text-start text-xs">
                <thead className="bg-surface-2 text-text-2">
                  <tr className="border-b border-border">
                    <th className="px-3 py-2 font-medium">Region / Authority</th>
                    <th className="px-3 py-2 font-medium">Period</th>
                    <th className="px-3 py-2 font-medium">ICU %</th>
                    <th className="px-3 py-2 font-medium">ED 4-hr %</th>
                    <th className="px-3 py-2 font-medium">Vacancy %</th>
                    <th className="px-3 py-2 font-medium">Length of Stay</th>
                    <th className="px-3 py-2 font-medium">Spend</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {connectedPreview.previewRows.map((row, idx) => (
                    <tr key={idx}>
                      <td className="px-3 py-2 font-medium text-text">{row.region}</td>
                      <td className="px-3 py-2 font-mono text-text-2">{row.period}</td>
                      <td className="px-3 py-2 font-mono tabular-nums">{row.icuPct}%</td>
                      <td className="px-3 py-2 font-mono tabular-nums">{row.ed4hrPct}%</td>
                      <td className="px-3 py-2 font-mono tabular-nums">{row.vacancyPct}%</td>
                      <td className="px-3 py-2 font-mono tabular-nums">{row.lengthOfStay}d</td>
                      <td className="px-3 py-2 font-mono tabular-nums">${row.spend.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}
      </Card>

      <div className="flex flex-wrap items-center gap-2">
        {(['All', 'Benchmarks', 'Regional CSVs', 'Methodology'] as const).map((folder) => (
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
          description="Connect a Health Authority CSV to validate regional hospital network metrics."
          primaryAction={{
            label: 'Connect / Upload Health Authority CSV',
            onClick: () => {
              setImportModalOpen(true);
            },
          }}
        />
      ) : view === 'grid' ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((file) => {
            const isCsv = file.name.endsWith('.csv');
            const isConnected = connectedPreview?.fileName === file.name;
            return (
              <Card key={file.id} className="flex flex-col justify-between gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-subtle text-brand-text">
                      {isCsv ? (
                        <FileSpreadsheet className="h-5 w-5" aria-hidden="true" />
                      ) : (
                        <FileText className="h-5 w-5" aria-hidden="true" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-text">{file.name}</div>
                      <div className="mt-0.5 font-mono text-caption tabular-nums text-text-3">
                        {formatBytes(file.sizeBytes)} · {formatDate(file.updatedAt)}
                        {file.rowCount ? ` · ${file.rowCount.toLocaleString()} rows` : ''}
                      </div>
                    </div>
                  </div>
                  <Badge tone={isConnected ? 'success' : 'neutral'} size="sm">
                    {isConnected ? 'Previewing' : file.folder}
                  </Badge>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-border-subtle pt-2">
                  {file.validation ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      leftIcon={<CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />}
                      onClick={() => {
                        setConnectedPreview(file.validation ?? null);
                      }}
                    >
                      {isConnected ? 'Active Preview' : 'Preview Summary'}
                    </Button>
                  ) : (
                    <span className="text-[11px] text-text-3">System artifact</span>
                  )}

                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    leftIcon={<Trash2 className="h-3.5 w-3.5 text-danger-text" />}
                    onClick={() => {
                      setFiles((prev) => prev.filter((item) => item.id !== file.id));
                      if (connectedPreview?.fileName === file.name) {
                        setConnectedPreview(null);
                      }
                      notify.success(`Removed ${file.name}`);
                    }}
                  >
                    Delete
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <div className="divide-y divide-border-subtle">
            {visible.map((file) => (
              <div key={file.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <FileSpreadsheet className="h-4 w-4 shrink-0 text-text-3" aria-hidden="true" />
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
                      if (connectedPreview?.fileName === file.name) {
                        setConnectedPreview(null);
                      }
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

      <ConnectHealthCsvModal
        open={importModalOpen}
        onOpenChange={setImportModalOpen}
        onConnectDataset={handleConnectDataset}
      />
    </div>
  );
}
