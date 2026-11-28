import { z } from 'zod';
import {
  ACCENT_PRESETS,
  DEFAULT_BRAND_HEX,
  formatOklch,
  generateBrandScale,
  generateTintedNeutrals,
  isValidHex,
  pickOnSolidColor,
  SCALE_STEPS,
  validateAccentContrast,
  type AccentPresetId,
} from './color';

export const THEME_MODES = ['light', 'dark', 'system'] as const;
export type ThemeMode = (typeof THEME_MODES)[number];
export type ResolvedTheme = 'light' | 'dark';

export const DENSITY_MODES = ['comfortable', 'compact', 'relaxed'] as const;
export type DensityMode = (typeof DENSITY_MODES)[number];

export const FONT_SCALE_MIN = 90;
export const FONT_SCALE_MAX = 120;

export const UI_PREFS_STORAGE_KEY = 'genial.ui.prefs';

export const uiPreferencesSchema = z.object({
  theme: z.enum(THEME_MODES).default('system'),
  density: z.enum(DENSITY_MODES).default('comfortable'),
  accentPreset: z.enum(['indigo', 'blue', 'emerald', 'amber', 'rose', 'violet', 'custom']).default('indigo'),
  customAccentHex: z
    .string()
    .refine(isValidHex, { message: 'Custom accent must be a 6-digit hex color.' })
    .default(DEFAULT_BRAND_HEX),
  fontScale: z.number().int().min(FONT_SCALE_MIN).max(FONT_SCALE_MAX).default(100),
  reducedMotion: z.enum(['system', 'reduce', 'no-preference']).default('system'),
});

export type UiPreferences = z.infer<typeof uiPreferencesSchema>;

export const DEFAULT_UI_PREFERENCES: UiPreferences = {
  theme: 'system',
  density: 'comfortable',
  accentPreset: 'indigo',
  customAccentHex: DEFAULT_BRAND_HEX,
  fontScale: 100,
  reducedMotion: 'system',
};

export function resolveTheme(mode: ThemeMode): ResolvedTheme {
  if (mode === 'light' || mode === 'dark') {
    return mode;
  }
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

export function resolveAccentHex(prefs: Pick<UiPreferences, 'accentPreset' | 'customAccentHex'>): string {
  if (prefs.accentPreset === 'custom') {
    return isValidHex(prefs.customAccentHex) ? prefs.customAccentHex.toUpperCase() : DEFAULT_BRAND_HEX;
  }
  const preset = ACCENT_PRESETS.find((item: { id: AccentPresetId }) => item.id === prefs.accentPreset);
  return preset?.hex ?? DEFAULT_BRAND_HEX;
}

export function readStoredPreferences(): UiPreferences {
  if (typeof window === 'undefined') {
    return DEFAULT_UI_PREFERENCES;
  }
  try {
    const raw = window.localStorage.getItem(UI_PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_UI_PREFERENCES;
    const parsedJson: unknown = JSON.parse(raw);
    const result = uiPreferencesSchema.safeParse(parsedJson);
    return result.success ? result.data : DEFAULT_UI_PREFERENCES;
  } catch {
    return DEFAULT_UI_PREFERENCES;
  }
}

export function savePreferences(prefs: UiPreferences): void {
  if (typeof window === 'undefined') return;
  try {
    const validated = uiPreferencesSchema.parse(prefs);
    window.localStorage.setItem(UI_PREFS_STORAGE_KEY, JSON.stringify(validated));
  } catch {
    // Ignore storage quota or private-mode errors; in-memory state still works.
  }
}

export function applyThemePreferences(prefs: UiPreferences, target?: HTMLElement): ResolvedTheme {
  const root = target ?? (typeof document !== 'undefined' ? document.documentElement : null);
  const resolved = resolveTheme(prefs.theme);

  if (!root) return resolved;

  root.setAttribute('data-theme', resolved);
  root.setAttribute('data-density', prefs.density);
  root.setAttribute('data-accent', prefs.accentPreset);
  root.style.colorScheme = resolved;

  const isReducedMotion =
    prefs.reducedMotion === 'reduce' ||
    (prefs.reducedMotion === 'system' &&
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  root.setAttribute('data-reduced-motion', isReducedMotion ? 'true' : 'false');
  root.style.setProperty('--font-scale', (prefs.fontScale / 100).toString());

  const accentHex = resolveAccentHex(prefs);
  const { hex: brandHex, oklch: brandOklch } = generateBrandScale(accentHex);
  const neutralHex = generateTintedNeutrals(accentHex);
  const contrastReport = validateAccentContrast(accentHex);
  const onSolid = pickOnSolidColor(brandHex[500]);

  for (const step of SCALE_STEPS) {
    root.style.setProperty(`--brand-${step}`, brandHex[step]);
    root.style.setProperty(`--brand-${step}-oklch`, formatOklch(brandOklch[step]));
    root.style.setProperty(`--neutral-${step}`, neutralHex[step]);
  }

  root.style.setProperty('--brand-on-solid', onSolid);
  root.style.setProperty(
    '--brand-text',
    resolved === 'dark' ? contrastReport.darkTextColor : contrastReport.lightTextColor,
  );

  // Subtle/border tokens adjusted per theme so dark mode lowers saturation instead of inverting
  if (resolved === 'dark') {
    root.style.setProperty('--brand-subtle', `color-mix(in oklch, ${brandHex[500]} 14%, #111114)`);
    root.style.setProperty('--brand-border', `color-mix(in oklch, ${brandHex[400]} 32%, #2A2A31)`);
  } else {
    root.style.setProperty('--brand-subtle', `color-mix(in oklch, ${brandHex[500]} 8%, #FFFFFF)`);
    root.style.setProperty('--brand-border', `color-mix(in oklch, ${brandHex[500]} 24%, #E1E1E6)`);
  }

  return resolved;
}
