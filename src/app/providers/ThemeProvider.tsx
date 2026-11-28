import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { ThemeContext, type ThemeContextValue } from '@/hooks/useTheme';
import { validateAccentContrast, type AccentPresetId } from '@/lib/color';
import {
  applyThemePreferences,
  DEFAULT_UI_PREFERENCES,
  FONT_SCALE_MAX,
  FONT_SCALE_MIN,
  readStoredPreferences,
  resolveAccentHex,
  resolveTheme,
  savePreferences,
  type DensityMode,
  type ResolvedTheme,
  type ThemeMode,
  type UiPreferences,
} from '@/lib/theme';

function runWithViewTransition(update: () => void, isReducedMotion: boolean): void {
  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => { finished: Promise<void> };
  };
  if (!isReducedMotion && typeof doc.startViewTransition === 'function') {
    doc.startViewTransition(update);
    return;
  }
  update();
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<UiPreferences>(() => readStoredPreferences());
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>(() =>
    resolveTheme(readStoredPreferences().theme),
  );

  useEffect(() => {
    const resolved = applyThemePreferences(preferences);
    setResolvedTheme(resolved);
    savePreferences(preferences);
  }, [preferences]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const colorSchemeQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const handleSystemChange = () => {
      const resolved = applyThemePreferences(preferences);
      setResolvedTheme(resolved);
    };

    colorSchemeQuery.addEventListener('change', handleSystemChange);
    motionQuery.addEventListener('change', handleSystemChange);
    return () => {
      colorSchemeQuery.removeEventListener('change', handleSystemChange);
      motionQuery.removeEventListener('change', handleSystemChange);
    };
  }, [preferences]);

  const isReducedMotion =
    preferences.reducedMotion === 'reduce' ||
    (preferences.reducedMotion === 'system' &&
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const setTheme = useCallback(
    (theme: ThemeMode) => {
      runWithViewTransition(() => {
        setPreferences((prev) => ({ ...prev, theme }));
      }, isReducedMotion);
    },
    [isReducedMotion],
  );

  const toggleTheme = useCallback(() => {
    runWithViewTransition(() => {
      setPreferences((prev) => {
        const current = resolveTheme(prev.theme);
        return { ...prev, theme: current === 'dark' ? 'light' : 'dark' };
      });
    }, isReducedMotion);
  }, [isReducedMotion]);

  const setDensity = useCallback((density: DensityMode) => {
    setPreferences((prev) => ({ ...prev, density }));
  }, []);

  const setAccentPreset = useCallback((accentPreset: AccentPresetId | 'custom') => {
    setPreferences((prev) => ({ ...prev, accentPreset }));
  }, []);

  const setCustomAccentHex = useCallback((customAccentHex: string) => {
    setPreferences((prev) => ({
      ...prev,
      accentPreset: 'custom',
      customAccentHex,
    }));
  }, []);

  const setFontScale = useCallback((scale: number) => {
    const clamped = Math.min(FONT_SCALE_MAX, Math.max(FONT_SCALE_MIN, Math.round(scale)));
    setPreferences((prev) => ({ ...prev, fontScale: clamped }));
  }, []);

  const setReducedMotion = useCallback((reducedMotion: UiPreferences['reducedMotion']) => {
    setPreferences((prev) => ({ ...prev, reducedMotion }));
  }, []);

  const resetPreferences = useCallback(() => {
    setPreferences(DEFAULT_UI_PREFERENCES);
  }, []);

  const accentHex = useMemo(() => resolveAccentHex(preferences), [preferences]);
  const accentContrast = useMemo(() => validateAccentContrast(accentHex), [accentHex]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      preferences,
      resolvedTheme,
      accentHex,
      accentContrast,
      setTheme,
      toggleTheme,
      setDensity,
      setAccentPreset,
      setCustomAccentHex,
      setFontScale,
      setReducedMotion,
      resetPreferences,
    }),
    [
      preferences,
      resolvedTheme,
      accentHex,
      accentContrast,
      setTheme,
      toggleTheme,
      setDensity,
      setAccentPreset,
      setCustomAccentHex,
      setFontScale,
      setReducedMotion,
      resetPreferences,
    ],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
