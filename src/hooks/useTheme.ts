import { createContext, useContext } from 'react';
import type { AccentContrastReport, AccentPresetId } from '@/lib/color';
import type { DensityMode, ResolvedTheme, ThemeMode, UiPreferences } from '@/lib/theme';

export interface ThemeContextValue {
  preferences: UiPreferences;
  resolvedTheme: ResolvedTheme;
  accentHex: string;
  accentContrast: AccentContrastReport;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  setDensity: (density: DensityMode) => void;
  setAccentPreset: (preset: AccentPresetId | 'custom') => void;
  setCustomAccentHex: (hex: string) => void;
  setFontScale: (scale: number) => void;
  setReducedMotion: (mode: UiPreferences['reducedMotion']) => void;
  resetPreferences: () => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider.');
  }
  return ctx;
}
