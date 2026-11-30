import { describe, expect, it } from 'vitest';
import {
  SAMPLE_HEALTH_AUTHORITY_CSV,
  validateAndParseHealthCsv,
} from './healthCsvParser';

describe('validateAndParseHealthCsv', () => {
  it('validates and summarizes the sample Health Authority CSV', () => {
    const res = validateAndParseHealthCsv(
      SAMPLE_HEALTH_AUTHORITY_CSV,
      'regional-nhs-icb-extract-2024.csv',
    );
    expect(res.valid).toBe(true);
    expect(res.rowCount).toBe(8);
    expect(res.columnChecks.every((c) => c.status === 'matched')).toBe(true);
    expect(res.summary?.regionsCount).toBe(4);
    expect(res.summary?.meanIcuPct).toBeGreaterThan(80);
    expect(res.previewRows).toHaveLength(5);
  });

  it('flags missing required columns clearly', () => {
    const invalidCsv = 'Region,ICU %,ED 4-hr %\nMidlands,85.2,71.4';
    const res = validateAndParseHealthCsv(invalidCsv, 'bad.csv');
    expect(res.valid).toBe(false);
    expect(res.errors[0]).toContain('Vacancy %');
    expect(res.errors[0]).toContain('Length of Stay');
    expect(res.errors[0]).toContain('Spend');
  });

  it('flags non-numeric metric values', () => {
    const malformed =
      'Region,ICU %,ED 4-hr %,Vacancy %,Length of Stay,Spend\nMidlands,N/A,71.4,10.2,6.5,5100';
    const res = validateAndParseHealthCsv(malformed, 'malformed.csv');
    expect(res.valid).toBe(false);
    expect(res.errors[0]).toContain('Row 2');
  });
});
