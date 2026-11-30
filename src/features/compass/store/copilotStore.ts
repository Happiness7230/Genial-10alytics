import { create } from 'zustand';

export type CompassScreenId = 'shock-recovery' | 'workforce-strain' | 'efficiency-levers';

export interface CompassKpiSnapshot {
  label: string;
  value: string;
  sublabel?: string | undefined;
  source: string;
}

export interface SimulatorSnapshot {
  losReductionPct: number;
  vacancyReductionPct: number;
  bedDaysFreed: number;
  virtualBedsEquivalent: number;
  procurementSavedUsd: number;
  co2AvoidedTonnes: number;
  clinicalWasteAvoidedTonnes: number;
}

export interface CompassScreenContext {
  screenId: CompassScreenId;
  screenTitle: string;
  boardQuestion: string;
  activeFilters: Record<string, string>;
  kpis: readonly CompassKpiSnapshot[];
  metricsSummary: Record<string, string | number | boolean | null | undefined>;
  sampleRows: readonly Record<string, string | number>[];
  simulator?: SimulatorSnapshot | undefined;
}

interface CopilotState {
  isOpen: boolean;
  pendingPrompt: string | null;
  activeContext: CompassScreenContext | null;
  setOpen: (open: boolean) => void;
  openWithPrompt: (prompt?: string) => void;
  clearPendingPrompt: () => void;
  setActiveContext: (context: CompassScreenContext) => void;
}

export const useCopilotStore = create<CopilotState>((set) => ({
  isOpen: false,
  pendingPrompt: null,
  activeContext: null,
  setOpen: (isOpen) => {
    set({ isOpen });
  },
  openWithPrompt: (prompt) => {
    set({ isOpen: true, pendingPrompt: prompt ?? null });
  },
  clearPendingPrompt: () => {
    set({ pendingPrompt: null });
  },
  setActiveContext: (activeContext) => {
    set({ activeContext });
  },
}));
