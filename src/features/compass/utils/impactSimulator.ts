import type { SimulatorSnapshot } from '../store/copilotStore';

// Transparent reference model for a 1,000-bed Regional Health Network at 84% baseline occupancy
const BASE_BEDS = 1000;
const BASE_OCCUPANCY = 0.84;
const ANNUAL_OCCUPIED_BED_DAYS = BASE_BEDS * 365 * BASE_OCCUPANCY; // 306,600 bed-days/yr
const VARIABLE_COST_PER_BED_DAY_USD = 485;
const ANNUAL_AGENCY_SAVINGS_PER_VACANCY_PCT_USD = 185_000;
const CO2_KG_PER_BED_DAY = 22;
const CLINICAL_WASTE_KG_PER_BED_DAY = 1.8;

export function calculateImpactSimulation(
  losReductionPct: number,
  vacancyReductionPct: number,
): SimulatorSnapshot {
  const losFactor = Math.max(0, Math.min(25, losReductionPct)) / 100;
  const vacancyFactor = Math.max(0, Math.min(30, vacancyReductionPct));

  // Reducing LoS frees occupied bed-days directly; closing vacancies improves discharge coordination throughput
  const flowSynergyMultiplier = 1 + vacancyFactor * 0.0025;
  const bedDaysFreed = Math.round(ANNUAL_OCCUPIED_BED_DAYS * losFactor * flowSynergyMultiplier);
  const virtualBedsEquivalent = Math.round(bedDaysFreed / 365);

  const procurementSavedUsd =
    bedDaysFreed * VARIABLE_COST_PER_BED_DAY_USD +
    vacancyFactor * ANNUAL_AGENCY_SAVINGS_PER_VACANCY_PCT_USD;

  const co2AvoidedTonnes = (bedDaysFreed * CO2_KG_PER_BED_DAY) / 1000;
  const clinicalWasteAvoidedTonnes = (bedDaysFreed * CLINICAL_WASTE_KG_PER_BED_DAY) / 1000;

  return {
    losReductionPct,
    vacancyReductionPct,
    bedDaysFreed,
    virtualBedsEquivalent,
    procurementSavedUsd,
    co2AvoidedTonnes,
    clinicalWasteAvoidedTonnes,
  };
}
