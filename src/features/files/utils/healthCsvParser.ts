export type RequiredMetricKey = 'icuPct' | 'ed4hrPct' | 'vacancyPct' | 'lengthOfStay' | 'spend';

export interface ColumnCheckResult {
  key: RequiredMetricKey;
  label: string;
  matchedHeader: string | null;
  status: 'matched' | 'missing';
}

export interface ParsedHealthRow {
  region: string;
  period: string;
  icuPct: number;
  ed4hrPct: number;
  vacancyPct: number;
  lengthOfStay: number;
  spend: number;
}

export interface HealthCsvValidationResult {
  valid: boolean;
  fileName: string;
  rowCount: number;
  headers: string[];
  columnChecks: ColumnCheckResult[];
  errors: string[];
  warnings: string[];
  summary: {
    meanIcuPct: number;
    meanEd4hrPct: number;
    meanVacancyPct: number;
    meanLosDays: number;
    meanSpend: number;
    regionsCount: number;
  } | null;
  previewRows: ParsedHealthRow[];
}

const REQUIRED_COLUMNS: readonly {
  key: RequiredMetricKey;
  label: string;
  aliases: readonly string[];
}[] = [
  {
    key: 'icuPct',
    label: 'ICU %',
    aliases: ['icu %', 'icu_pct', 'icu_occupancy_pct', 'icu occupancy %', 'icu occupancy', 'icu'],
  },
  {
    key: 'ed4hrPct',
    label: 'ED 4-hr %',
    aliases: ['ed 4-hr %', 'ed 4hr %', 'ed_4hr_pct', 'ed_4hr', 'ed performance %', 'ed performance'],
  },
  {
    key: 'vacancyPct',
    label: 'Vacancy %',
    aliases: ['vacancy %', 'vacancy_rate_pct', 'vacancy rate %', 'vacancy rate', 'vacancy'],
  },
  {
    key: 'lengthOfStay',
    label: 'Length of Stay',
    aliases: ['length of stay', 'length_of_stay', 'length_of_stay_days', 'los', 'avg_los', 'los_days'],
  },
  {
    key: 'spend',
    label: 'Spend',
    aliases: ['spend', 'spend_per_capita', 'per_capita_spend', 'health_spend', 'spend_usd'],
  },
];

const REGION_ALIASES = ['region', 'authority', 'health_authority', 'hospital_network', 'country', 'country_name'];
const PERIOD_ALIASES = ['period', 'quarter', 'year_quarter', 'year', 'date'];

function normalizeHeader(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, ' ');
}

function splitCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i] ?? '';
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

function parseNumericCell(raw: string | undefined): number {
  if (!raw) return Number.NaN;
  const cleaned = raw.replace(/[$,£%\s]/g, '');
  if (!cleaned) return Number.NaN;
  return Number(cleaned);
}

export const SAMPLE_HEALTH_AUTHORITY_CSV = [
  'Region,Quarter,ICU %,ED 4-hr %,Vacancy %,Length of Stay,Spend',
  'Midlands Acute Network,2024 Q1,88.4,70.2,11.8,7.9,4920',
  'Midlands Acute Network,2024 Q2,86.1,72.4,11.2,7.5,4985',
  'North West ICB,2024 Q1,90.2,68.1,13.4,8.6,4710',
  'North West ICB,2024 Q2,88.9,69.5,12.9,8.3,4760',
  'South Coast Trust Group,2024 Q1,82.5,76.8,9.4,6.4,5210',
  'South Coast Trust Group,2024 Q2,81.0,78.1,9.1,6.1,5260',
  'Nordic Regional Pilot,2024 Q1,74.8,86.2,6.2,5.3,5890',
  'Nordic Regional Pilot,2024 Q2,73.9,87.4,5.9,5.1,5930',
].join('\n');

export function validateAndParseHealthCsv(
  rawText: string,
  fileName: string,
): HealthCsvValidationResult {
  const lines = rawText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length < 2) {
    return {
      valid: false,
      fileName,
      rowCount: 0,
      headers: [],
      columnChecks: REQUIRED_COLUMNS.map((c) => ({
        key: c.key,
        label: c.label,
        matchedHeader: null,
        status: 'missing',
      })),
      errors: ['CSV must include a header row and at least 1 data row.'],
      warnings: [],
      summary: null,
      previewRows: [],
    };
  }

  const rawHeaders = splitCsvLine(lines[0] ?? '');
  const normalizedHeaders = rawHeaders.map(normalizeHeader);

  const indexByKey: Partial<Record<RequiredMetricKey, number>> = {};
  const columnChecks: ColumnCheckResult[] = REQUIRED_COLUMNS.map((req) => {
    const idx = normalizedHeaders.findIndex((h) => req.aliases.includes(h));
    if (idx >= 0) {
      indexByKey[req.key] = idx;
      return {
        key: req.key,
        label: req.label,
        matchedHeader: rawHeaders[idx] ?? req.label,
        status: 'matched',
      };
    }
    return {
      key: req.key,
      label: req.label,
      matchedHeader: null,
      status: 'missing',
    };
  });

  const missingCols = columnChecks.filter((c) => c.status === 'missing');
  const errors: string[] = [];
  const warnings: string[] = [];

  if (missingCols.length > 0) {
    errors.push(
      `Missing required column(s): ${missingCols.map((c) => c.label).join(', ')}.`,
    );
    return {
      valid: false,
      fileName,
      rowCount: lines.length - 1,
      headers: rawHeaders,
      columnChecks,
      errors,
      warnings,
      summary: null,
      previewRows: [],
    };
  }

  const regionIdx = normalizedHeaders.findIndex((h) => REGION_ALIASES.includes(h));
  const periodIdx = normalizedHeaders.findIndex((h) => PERIOD_ALIASES.includes(h));
  if (regionIdx < 0) {
    warnings.push('No Region/Authority column detected; rows grouped as "Regional Network".');
  }

  const parsedRows: ParsedHealthRow[] = [];
  for (let r = 1; r < lines.length; r++) {
    const cells = splitCsvLine(lines[r] ?? '');
    const icuPct = parseNumericCell(cells[indexByKey.icuPct ?? -1]);
    const ed4hrPct = parseNumericCell(cells[indexByKey.ed4hrPct ?? -1]);
    const vacancyPct = parseNumericCell(cells[indexByKey.vacancyPct ?? -1]);
    const lengthOfStay = parseNumericCell(cells[indexByKey.lengthOfStay ?? -1]);
    const spend = parseNumericCell(cells[indexByKey.spend ?? -1]);

    if (
      !Number.isFinite(icuPct) ||
      !Number.isFinite(ed4hrPct) ||
      !Number.isFinite(vacancyPct) ||
      !Number.isFinite(lengthOfStay) ||
      !Number.isFinite(spend)
    ) {
      errors.push(`Row ${r + 1} contains non-numeric or blank values in a required metric column.`);
      continue;
    }

    if (icuPct < 0 || icuPct > 100 || ed4hrPct < 0 || ed4hrPct > 100 || vacancyPct < 0 || vacancyPct > 100) {
      warnings.push(`Row ${r + 1} has percentage metrics outside 0–100%.`);
    }

    const rawRegion = regionIdx >= 0 ? cells[regionIdx]?.trim() : undefined;
    const rawPeriod = periodIdx >= 0 ? cells[periodIdx]?.trim() : undefined;

    parsedRows.push({
      region: rawRegion && rawRegion.length > 0 ? rawRegion : `Regional Network`,
      period: rawPeriod && rawPeriod.length > 0 ? rawPeriod : `Row ${r}`,
      icuPct,
      ed4hrPct,
      vacancyPct,
      lengthOfStay,
      spend,
    });
  }

  if (parsedRows.length === 0) {
    if (errors.length === 0) {
      errors.push('No valid numeric rows could be parsed.');
    }
    return {
      valid: false,
      fileName,
      rowCount: 0,
      headers: rawHeaders,
      columnChecks,
      errors,
      warnings,
      summary: null,
      previewRows: [],
    };
  }

  const count = parsedRows.length;
  const mean = (selector: (row: ParsedHealthRow) => number) =>
    parsedRows.reduce((acc, row) => acc + selector(row), 0) / count;

  const regions = new Set(parsedRows.map((row) => row.region));

  return {
    valid: errors.length === 0,
    fileName,
    rowCount: count,
    headers: rawHeaders,
    columnChecks,
    errors,
    warnings: warnings.slice(0, 3),
    summary: {
      meanIcuPct: Number(mean((r) => r.icuPct).toFixed(1)),
      meanEd4hrPct: Number(mean((r) => r.ed4hrPct).toFixed(1)),
      meanVacancyPct: Number(mean((r) => r.vacancyPct).toFixed(1)),
      meanLosDays: Number(mean((r) => r.lengthOfStay).toFixed(1)),
      meanSpend: Math.round(mean((r) => r.spend)),
      regionsCount: regions.size,
    },
    previewRows: parsedRows.slice(0, 5),
  };
}
