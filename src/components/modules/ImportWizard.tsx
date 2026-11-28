import { CheckCircle2, Download, FileSpreadsheet, UploadCloud } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import type { ZodType, ZodTypeDef } from 'zod';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Progress } from '@/components/ui/Progress';
import { Select } from '@/components/ui/Select';
import { Stepper } from '@/components/ui/Stepper';
import { cn } from '@/lib/cn';
import { escapeCsvCell, sanitizeFilename } from '@/lib/security';

export interface ImportTargetField {
  key: string;
  label: string;
  required?: boolean | undefined;
}

export interface ImportWizardProps<TRow> {
  fields: readonly ImportTargetField[];
  rowSchema: ZodType<TRow, ZodTypeDef, unknown>;
  onImport: (rows: readonly TRow[], onProgress: (pct: number) => void) => Promise<void>;
  maxBytes?: number | undefined;
  maxRows?: number | undefined;
  className?: string | undefined;
}

interface ParsedSource {
  fileName: string;
  headers: string[];
  rawRows: Record<string, string>[];
}

interface ValidatedRow<TRow> {
  rowNumber: number;
  raw: Record<string, string>;
  parsed?: TRow | undefined;
  errors: string[];
}

function parseCsvText(text: string): { headers: string[]; rows: Record<string, string>[] } {
  const lines: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const next = text[i + 1];
    if (ch === undefined) break;

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell.trim());
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && next === '\n') i += 1;
      row.push(cell.trim());
      if (row.some((v) => v.length > 0)) {
        lines.push(row);
      }
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell.trim());
    if (row.some((v) => v.length > 0)) {
      lines.push(row);
    }
  }

  const headerLine = lines[0];
  if (!headerLine) return { headers: [], rows: [] };
  const headers = headerLine.map((h, idx) => h || `column_${idx + 1}`);
  const rows = lines.slice(1).map((cols) => {
    const record: Record<string, string> = {};
    headers.forEach((header, idx) => {
      record[header] = cols[idx] ?? '';
    });
    return record;
  });

  return { headers, rows };
}

function parseJsonRows(text: string): { headers: string[]; rows: Record<string, string>[] } {
  const parsed: unknown = JSON.parse(text);
  if (!Array.isArray(parsed)) {
    throw new Error('JSON import must contain a top-level array of objects.');
  }
  const headerSet = new Set<string>();
  const rows: Record<string, string>[] = [];
  for (const item of parsed) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const obj = item as Record<string, unknown>;
    const normalized: Record<string, string> = {};
    for (const [k, v] of Object.entries(obj)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      headerSet.add(k);
      normalized[k] = typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean' ? String(v) : '';
    }
    rows.push(normalized);
  }
  return { headers: [...headerSet], rows };
}

const IMPORT_STEPS = [
  { id: 'upload', title: 'Upload' },
  { id: 'map', title: 'Map columns' },
  { id: 'validate', title: 'Validate' },
  { id: 'import', title: 'Import' },
] as const;

export function ImportWizard<TRow>({
  fields,
  rowSchema,
  onImport,
  maxBytes = 2 * 1024 * 1024,
  maxRows = 5000,
  className,
}: ImportWizardProps<TRow>) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [step, setStep] = useState(0);
  const [parseError, setParseError] = useState<string | null>(null);
  const [source, setSource] = useState<ParsedSource | null>(null);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [skipInvalid, setSkipInvalid] = useState(true);
  const [progress, setProgress] = useState(0);
  const [importing, setImporting] = useState(false);
  const [importDoneCount, setImportDoneCount] = useState<number | null>(null);

  const handleFile = async (file: File) => {
    setParseError(null);
    if (file.size > maxBytes) {
      setParseError(`File exceeds ${(maxBytes / (1024 * 1024)).toFixed(1)} MB limit.`);
      return;
    }

    const cleanName = sanitizeFilename(file.name);
    const lower = cleanName.toLowerCase();
    if (!lower.endsWith('.csv') && !lower.endsWith('.json')) {
      setParseError('Only .csv and .json files are supported.');
      return;
    }

    try {
      const content = await file.text();
      const parsed = lower.endsWith('.json') ? parseJsonRows(content) : parseCsvText(content);
      if (parsed.headers.length === 0 || parsed.rows.length === 0) {
        setParseError('The file does not contain any importable rows.');
        return;
      }
      if (parsed.rows.length > maxRows) {
        setParseError(`File contains ${parsed.rows.length} rows, exceeding limit of ${maxRows}.`);
        return;
      }

      const autoMapping: Record<string, string> = {};
      for (const field of fields) {
        const match = parsed.headers.find(
          (h) =>
            h.toLowerCase() === field.key.toLowerCase() ||
            h.toLowerCase() === field.label.toLowerCase(),
        );
        if (match) autoMapping[field.key] = match;
      }

      setSource({ fileName: cleanName, headers: parsed.headers, rawRows: parsed.rows });
      setMapping(autoMapping);
      setImportDoneCount(null);
      setStep(1);
    } catch (err) {
      setParseError(err instanceof Error ? err.message : 'Could not parse uploaded file.');
    }
  };

  const missingRequiredFields = useMemo(
    () => fields.filter((f) => f.required && !mapping[f.key]),
    [fields, mapping],
  );

  const validatedRows = useMemo<ValidatedRow<TRow>[]>(() => {
    if (!source) return [];
    return source.rawRows.map((raw, idx) => {
      const mappedObj: Record<string, string> = {};
      for (const field of fields) {
        const sourceCol = mapping[field.key];
        if (sourceCol) {
          mappedObj[field.key] = raw[sourceCol] ?? '';
        }
      }
      const res = rowSchema.safeParse(mappedObj);
      if (res.success) {
        return { rowNumber: idx + 1, raw: mappedObj, parsed: res.data, errors: [] };
      }
      const errors = res.error.issues.map(
        (issue) => `${issue.path.join('.') || 'row'}: ${issue.message}`,
      );
      return { rowNumber: idx + 1, raw: mappedObj, errors };
    });
  }, [fields, mapping, rowSchema, source]);

  const validRows = useMemo(
    () => validatedRows.filter((r): r is ValidatedRow<TRow> & { parsed: TRow } => r.parsed !== undefined),
    [validatedRows],
  );
  const invalidRows = useMemo(
    () => validatedRows.filter((r) => r.errors.length > 0),
    [validatedRows],
  );

  const downloadErrorsCsv = () => {
    if (invalidRows.length === 0) return;
    const headers = ['row', ...fields.map((f) => f.key), 'errors'];
    const lines = [
      headers.map(escapeCsvCell).join(','),
      ...invalidRows.map((row) =>
        [row.rowNumber, ...fields.map((f) => row.raw[f.key] ?? ''), row.errors.join(' | ')]
          .map(escapeCsvCell)
          .join(','),
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'import-errors.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const runImport = async () => {
    setStep(3);
    setImporting(true);
    setProgress(0);
    setParseError(null);
    try {
      const payload = validRows.map((r) => r.parsed);
      await onImport(payload, setProgress);
      setProgress(100);
      setImportDoneCount(payload.length);
    } catch (err) {
      setParseError(err instanceof Error ? err.message : 'Import failed.');
    } finally {
      setImporting(false);
    }
  };

  return (
    <section
      aria-label="Bulk import wizard"
      className={cn('rounded-xl border border-border bg-surface p-6 shadow-e1', className)}
    >
      <Stepper steps={IMPORT_STEPS} currentStep={step} />

      <div className="mt-6 space-y-5">
        {parseError ? <Alert tone="danger" title="Import notice" description={parseError} /> : null}

        {step === 0 ? (
          <div className="space-y-4">
            <input
              ref={inputRef}
              type="file"
              accept=".csv,.json"
              className="sr-only"
              aria-label="Select CSV or JSON file"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void handleFile(file);
                event.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => {
                inputRef.current?.click();
              }}
              className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-surface-2/60 px-6 py-10 text-center transition-colors hover:border-brand hover:bg-brand-subtle/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]"
            >
              <UploadCloud className="h-7 w-7 text-brand-text" aria-hidden="true" />
              <span className="text-sm font-medium text-text">
                Choose a CSV or JSON file to import
              </span>
              <span className="text-xs text-text-3">
                Max {maxRows.toLocaleString()} rows · {(maxBytes / (1024 * 1024)).toFixed(1)} MB limit
              </span>
            </button>
          </div>
        ) : null}

        {step === 1 && source ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border-subtle bg-surface-2/70 px-3.5 py-2.5 text-xs">
              <span className="flex items-center gap-2 font-medium text-text">
                <FileSpreadsheet className="h-4 w-4 text-brand-text" aria-hidden="true" />
                {source.fileName}
              </span>
              <span className="font-mono tabular-nums text-text-3">
                {source.rawRows.length} rows · {source.headers.length} columns
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {fields.map((field) => (
                <Select
                  key={field.key}
                  label={field.label}
                  required={Boolean(field.required)}
                  clearable={!field.required}
                  placeholder="Select column..."
                  value={mapping[field.key] ?? ''}
                  onValueChange={(col) => {
                    setMapping((prev) => ({ ...prev, [field.key]: col }));
                  }}
                  options={source.headers.map((h) => ({ value: h, label: h }))}
                />
              ))}
            </div>

            {missingRequiredFields.length > 0 ? (
              <p className="text-xs text-warning-text">
                Map required fields to continue:{' '}
                {missingRequiredFields.map((f) => f.label).join(', ')}
              </p>
            ) : null}

            <div className="flex items-center justify-between pt-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setStep(0);
                }}
              >
                Back
              </Button>
              <Button
                type="button"
                disabled={missingRequiredFields.length > 0}
                onClick={() => {
                  setStep(2);
                }}
              >
                Validate rows
              </Button>
            </div>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Badge tone="success" className="tabular-nums">
                  {validRows.length} valid
                </Badge>
                {invalidRows.length > 0 ? (
                  <Badge tone="danger" className="tabular-nums">
                    {invalidRows.length} invalid
                  </Badge>
                ) : null}
              </div>

              <div className="flex items-center gap-2">
                {invalidRows.length > 0 ? (
                  <>
                    <label className="flex items-center gap-1.5 text-xs text-text-2">
                      <input
                        type="checkbox"
                        checked={skipInvalid}
                        onChange={(e) => {
                          setSkipInvalid(e.target.checked);
                        }}
                      />
                      Skip invalid rows
                    </label>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      leftIcon={<Download className="h-3.5 w-3.5" />}
                      onClick={downloadErrorsCsv}
                    >
                      Error CSV
                    </Button>
                  </>
                ) : null}
              </div>
            </div>

            <div className="max-h-64 overflow-auto rounded-lg border border-border">
              <table className="w-full border-collapse text-start text-xs">
                <thead className="sticky top-0 bg-surface-2 text-text-2">
                  <tr className="border-b border-border">
                    <th className="px-3 py-2 font-medium">#</th>
                    {fields.map((f) => (
                      <th key={f.key} className="px-3 py-2 font-medium">
                        {f.label}
                      </th>
                    ))}
                    <th className="px-3 py-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {validatedRows.slice(0, 50).map((row) => (
                    <tr key={row.rowNumber} className={row.errors.length > 0 ? 'bg-danger-subtle/30' : undefined}>
                      <td className="px-3 py-2 font-mono tabular-nums text-text-3">{row.rowNumber}</td>
                      {fields.map((f) => (
                        <td key={f.key} className="max-w-[180px] truncate px-3 py-2 text-text">
                          {row.raw[f.key] ?? ''}
                        </td>
                      ))}
                      <td className="px-3 py-2">
                        {row.errors.length === 0 ? (
                          <Badge tone="success" size="sm">
                            Valid
                          </Badge>
                        ) : (
                          <span className="text-caption font-medium text-danger-text">
                            {row.errors[0]}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between pt-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setStep(1);
                }}
              >
                Back
              </Button>
              <Button
                type="button"
                disabled={validRows.length === 0 || (invalidRows.length > 0 && !skipInvalid)}
                onClick={() => {
                  void runImport();
                }}
              >
                Import {validRows.length} {validRows.length === 1 ? 'row' : 'rows'}
              </Button>
            </div>
          </div>
        ) : null}

        {step === 3 ? (
          <div className="space-y-4 py-4">
            {importing ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-text">Importing records...</span>
                  <span className="font-mono tabular-nums text-text-3">{progress}%</span>
                </div>
                <Progress value={progress} />
              </div>
            ) : importDoneCount !== null ? (
              <div className="flex flex-col items-center gap-3 text-center">
                <CheckCircle2 className="h-8 w-8 text-success-text" aria-hidden="true" />
                <div>
                  <h3 className="text-base font-semibold text-text">
                    Imported {importDoneCount} {importDoneCount === 1 ? 'record' : 'records'}
                  </h3>
                  {invalidRows.length > 0 ? (
                    <p className="mt-1 text-xs text-text-3">
                      {invalidRows.length} invalid rows were skipped.
                    </p>
                  ) : null}
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setSource(null);
                    setMapping({});
                    setImportDoneCount(null);
                    setStep(0);
                  }}
                >
                  Import another file
                </Button>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
