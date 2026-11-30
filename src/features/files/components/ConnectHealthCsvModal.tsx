import {
  AlertCircle,
  CheckCircle2,
  Database,
  Download,
  FileSpreadsheet,
  Sparkles,
  UploadCloud,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { cn } from '@/lib/cn';
import { sanitizeFilename } from '@/lib/security';
import {
  SAMPLE_HEALTH_AUTHORITY_CSV,
  validateAndParseHealthCsv,
  type HealthCsvValidationResult,
} from '../utils/healthCsvParser';

export function ConnectHealthCsvModal({
  open,
  onOpenChange,
  onConnectDataset,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConnectDataset: (result: HealthCsvValidationResult, sizeBytes: number) => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const dropzoneRef = useRef<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [validation, setValidation] = useState<HealthCsvValidationResult | null>(null);
  const [fileSize, setFileSize] = useState<number>(0);

  const processCsvText = useCallback((rawText: string, rawName: string, sizeBytes: number) => {
    const cleanName = sanitizeFilename(rawName);
    const result = validateAndParseHealthCsv(rawText, cleanName);
    setFileSize(sizeBytes);
    setValidation(result);
  }, []);

  const handleFile = useCallback(
    async (file: File) => {
      if (!file.name.toLowerCase().endsWith('.csv') && file.type !== 'text/csv') {
        setValidation({
          valid: false,
          fileName: sanitizeFilename(file.name),
          rowCount: 0,
          headers: [],
          columnChecks: [
            { key: 'icuPct', label: 'ICU %', matchedHeader: null, status: 'missing' },
            { key: 'ed4hrPct', label: 'ED 4-hr %', matchedHeader: null, status: 'missing' },
            { key: 'vacancyPct', label: 'Vacancy %', matchedHeader: null, status: 'missing' },
            { key: 'lengthOfStay', label: 'Length of Stay', matchedHeader: null, status: 'missing' },
            { key: 'spend', label: 'Spend', matchedHeader: null, status: 'missing' },
          ],
          errors: ['Only .csv files are supported for Health Authority dataset ingestion.'],
          warnings: [],
          summary: null,
          previewRows: [],
        });
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setValidation({
          valid: false,
          fileName: sanitizeFilename(file.name),
          rowCount: 0,
          headers: [],
          columnChecks: [],
          errors: ['File exceeds the 5.0 MB browser ingestion limit.'],
          warnings: [],
          summary: null,
          previewRows: [],
        });
        return;
      }

      const text = await file.text();
      processCsvText(text, file.name, file.size);
    },
    [processCsvText],
  );

  useEffect(() => {
    const node = dropzoneRef.current;
    if (!node) return;
    const onDragOver = (e: DragEvent) => {
      e.preventDefault();
      setDragging(true);
    };
    const onDragLeave = () => {
      setDragging(false);
    };
    const onDrop = (e: DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const dropped = e.dataTransfer?.files[0];
      if (dropped) void handleFile(dropped);
    };
    node.addEventListener('dragover', onDragOver);
    node.addEventListener('dragleave', onDragLeave);
    node.addEventListener('drop', onDrop);
    return () => {
      node.removeEventListener('dragover', onDragOver);
      node.removeEventListener('dragleave', onDragLeave);
      node.removeEventListener('drop', onDrop);
    };
  }, [handleFile]);

  const downloadTemplate = () => {
    const blob = new Blob([SAMPLE_HEALTH_AUTHORITY_CSV], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'health-authority-compass-template.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      size="lg"
      title="Connect / Upload Health Authority CSV"
      description="Plug any regional hospital network or Ministry of Health extract into Capacity Compass. Validates the 5 core schema columns before preview."
      footer={
        <>
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              onOpenChange(false);
            }}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="primary"
            disabled={!validation?.valid}
            leftIcon={<Database className="h-3.5 w-3.5" />}
            onClick={() => {
              if (validation?.valid) {
                onConnectDataset(validation, fileSize);
                onOpenChange(false);
              }
            }}
          >
            Connect Dataset Preview
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {/* Quick Demo Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface-2/60 p-3">
          <div className="text-xs text-text-2">
            Need sample telemetry? Load a multi-network regional CSV or download the schema template.
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="secondary"
              leftIcon={<Sparkles className="h-3.5 w-3.5 text-brand" />}
              onClick={() => {
                processCsvText(
                  SAMPLE_HEALTH_AUTHORITY_CSV,
                  'regional-nhs-icb-extract-2024.csv',
                  new Blob([SAMPLE_HEALTH_AUTHORITY_CSV]).size,
                );
              }}
            >
              Load Sample Health Authority CSV
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              leftIcon={<Download className="h-3.5 w-3.5" />}
              onClick={downloadTemplate}
            >
              Template CSV
            </Button>
          </div>
        </div>

        {/* Dropzone */}
        <div
          ref={dropzoneRef}
          className={cn(
            'flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors',
            dragging ? 'border-brand bg-brand-subtle/40' : 'border-border bg-surface hover:border-border-strong',
          )}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".csv,text/csv"
            aria-label="Upload Health Authority CSV file"
            className="sr-only"
            onChange={(e) => {
              const picked = e.target.files?.[0];
              if (picked) void handleFile(picked);
              e.target.value = '';
            }}
          />
          <UploadCloud className="h-7 w-7 text-brand" strokeWidth={1.6} aria-hidden="true" />
          <div className="space-y-0.5">
            <p className="text-sm font-medium text-text">Drop Health Authority CSV here</p>
            <p className="text-xs text-text-3">
              Required columns: ICU %, ED 4-hr %, Vacancy %, Length of Stay, Spend (max 5 MB)
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() => {
              inputRef.current?.click();
            }}
          >
            Browse CSV file
          </Button>
        </div>

        {/* Column Schema Validation Status */}
        {validation ? (
          <div className="space-y-3 rounded-xl border border-border bg-surface p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-2.5">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="h-4 w-4 text-brand" aria-hidden="true" />
                <span className="text-xs font-semibold text-text">{validation.fileName}</span>
                {validation.rowCount > 0 ? (
                  <Badge tone="neutral" size="sm" className="font-mono">
                    {validation.rowCount} rows
                  </Badge>
                ) : null}
              </div>
              <Badge tone={validation.valid ? 'success' : 'danger'} size="sm">
                {validation.valid ? 'Schema Validated' : 'Validation Failed'}
              </Badge>
            </div>

            {/* Required 5 Columns Checklist */}
            {validation.columnChecks.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {validation.columnChecks.map((col) => (
                  <span
                    key={col.key}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium',
                      col.status === 'matched'
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                        : 'border-danger-border bg-danger-subtle text-danger-text',
                    )}
                  >
                    {col.status === 'matched' ? (
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{col.label}</span>
                  </span>
                ))}
              </div>
            ) : null}

            {validation.errors.length > 0 ? (
              <Alert
                tone="danger"
                title="Schema validation error"
                description={validation.errors.join(' ')}
              />
            ) : null}

            {validation.warnings.length > 0 ? (
              <Alert
                tone="warning"
                title="Ingestion note"
                description={validation.warnings.join(' ')}
              />
            ) : null}

            {/* Live Computed Compass Readiness Summary */}
            {validation.valid && validation.summary ? (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                  <div className="rounded-lg border border-border-subtle bg-surface-2/60 p-2.5">
                    <p className="text-[11px] text-text-3">Mean ICU %</p>
                    <p className="font-mono text-sm font-bold text-text">{validation.summary.meanIcuPct}%</p>
                  </div>
                  <div className="rounded-lg border border-border-subtle bg-surface-2/60 p-2.5">
                    <p className="text-[11px] text-text-3">Mean ED 4-hr</p>
                    <p className="font-mono text-sm font-bold text-text">{validation.summary.meanEd4hrPct}%</p>
                  </div>
                  <div className="rounded-lg border border-border-subtle bg-surface-2/60 p-2.5">
                    <p className="text-[11px] text-text-3">Mean Vacancy</p>
                    <p className="font-mono text-sm font-bold text-text">{validation.summary.meanVacancyPct}%</p>
                  </div>
                  <div className="rounded-lg border border-border-subtle bg-surface-2/60 p-2.5">
                    <p className="text-[11px] text-text-3">Mean LoS</p>
                    <p className="font-mono text-sm font-bold text-text">{validation.summary.meanLosDays}d</p>
                  </div>
                  <div className="rounded-lg border border-border-subtle bg-surface-2/60 p-2.5">
                    <p className="text-[11px] text-text-3">Mean Spend</p>
                    <p className="font-mono text-sm font-bold text-text">
                      ${validation.summary.meanSpend.toLocaleString()}
                    </p>
                  </div>
                </div>

                {/* Preview Table */}
                <div className="max-h-44 overflow-auto rounded-lg border border-border-subtle">
                  <table className="w-full border-collapse text-start text-xs">
                    <thead className="sticky top-0 bg-surface-2 text-text-2">
                      <tr className="border-b border-border">
                        <th className="px-2.5 py-1.5 font-medium">Region</th>
                        <th className="px-2.5 py-1.5 font-medium">Period</th>
                        <th className="px-2.5 py-1.5 font-medium">ICU %</th>
                        <th className="px-2.5 py-1.5 font-medium">ED 4-hr %</th>
                        <th className="px-2.5 py-1.5 font-medium">Vacancy %</th>
                        <th className="px-2.5 py-1.5 font-medium">LoS (d)</th>
                        <th className="px-2.5 py-1.5 font-medium">Spend</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-subtle">
                      {validation.previewRows.map((row, idx) => (
                        <tr key={idx}>
                          <td className="px-2.5 py-1.5 font-medium text-text">{row.region}</td>
                          <td className="px-2.5 py-1.5 font-mono text-text-2">{row.period}</td>
                          <td className="px-2.5 py-1.5 font-mono tabular-nums">{row.icuPct}%</td>
                          <td className="px-2.5 py-1.5 font-mono tabular-nums">{row.ed4hrPct}%</td>
                          <td className="px-2.5 py-1.5 font-mono tabular-nums">{row.vacancyPct}%</td>
                          <td className="px-2.5 py-1.5 font-mono tabular-nums">{row.lengthOfStay}</td>
                          <td className="px-2.5 py-1.5 font-mono tabular-nums">
                            ${row.spend.toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </Dialog>
  );
}
