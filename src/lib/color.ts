export interface OklchColor {
  l: number;
  c: number;
  h: number;
}

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export const SCALE_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
export type ScaleStep = (typeof SCALE_STEPS)[number];
export type ColorScale = Record<ScaleStep, string>;

export type AccentPresetId = 'indigo' | 'blue' | 'emerald' | 'amber' | 'rose' | 'violet';

export interface AccentPreset {
  id: AccentPresetId;
  label: string;
  hex: string;
}

export const ACCENT_PRESETS: readonly AccentPreset[] = [
  { id: 'indigo', label: 'Indigo', hex: '#5E6AD2' },
  { id: 'blue', label: 'Cobalt', hex: '#2563EB' },
  { id: 'emerald', label: 'Emerald', hex: '#059669' },
  { id: 'amber', label: 'Amber', hex: '#B45309' },
  { id: 'rose', label: 'Rose', hex: '#E11D48' },
  { id: 'violet', label: 'Violet', hex: '#7C3AED' },
] as const;

export const DEFAULT_BRAND_HEX = '#5E6AD2';

const HEX_PATTERN = /^#([0-9a-fA-F]{6})$/;

export function isValidHex(hex: string): boolean {
  return HEX_PATTERN.test(hex.trim());
}

export function normalizeHex(hex: string): string {
  const trimmed = hex.trim();
  if (!HEX_PATTERN.test(trimmed)) {
    throw new Error(`Invalid 6-digit hex color: "${hex}"`);
  }
  return trimmed.toUpperCase();
}

export function hexToRgb(hex: string): RgbColor {
  const normalized = normalizeHex(hex);
  const r = Number.parseInt(normalized.slice(1, 3), 16);
  const g = Number.parseInt(normalized.slice(3, 5), 16);
  const b = Number.parseInt(normalized.slice(5, 7), 16);
  return { r, g, b };
}

export function rgbToHex(rgb: RgbColor): string {
  const clampByte = (n: number): string =>
    Math.min(255, Math.max(0, Math.round(n)))
      .toString(16)
      .padStart(2, '0')
      .toUpperCase();
  return `#${clampByte(rgb.r)}${clampByte(rgb.g)}${clampByte(rgb.b)}`;
}

function srgbChannelToLinear(channel255: number): number {
  const c = channel255 / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function linearChannelToSrgb(linear: number): number {
  const clamped = Math.min(1, Math.max(0, linear));
  const srgb =
    clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * clamped ** (1 / 2.4) - 0.055;
  return srgb * 255;
}

export function hexToOklch(hex: string): OklchColor {
  const { r, g, b } = hexToRgb(hex);
  const lr = srgbChannelToLinear(r);
  const lg = srgbChannelToLinear(g);
  const lb = srgbChannelToLinear(b);

  const l = 0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb;
  const m = 0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb;
  const s = 0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb;

  const l_ = Math.cbrt(l);
  const m_ = Math.cbrt(m);
  const s_ = Math.cbrt(s);

  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
  const a = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
  const okb = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;

  const C = Math.hypot(a, okb);
  let H = (Math.atan2(okb, a) * 180) / Math.PI;
  if (H < 0) H += 360;

  return { l: L, c: C, h: C < 1e-5 ? 0 : H };
}

function oklchToLinearRgb(oklch: OklchColor): { r: number; g: number; b: number } {
  const hRad = (oklch.h * Math.PI) / 180;
  const a = oklch.c * Math.cos(hRad);
  const okb = oklch.c * Math.sin(hRad);

  const l_ = oklch.l + 0.3963377774 * a + 0.2158037573 * okb;
  const m_ = oklch.l - 0.1055613458 * a - 0.0638541728 * okb;
  const s_ = oklch.l - 0.0894841775 * a - 1.291485548 * okb;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  return {
    r: 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    g: -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    b: -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  };
}

function isInSrgbGamut(rgb: { r: number; g: number; b: number }): boolean {
  const eps = 1e-5;
  return (
    rgb.r >= -eps &&
    rgb.r <= 1 + eps &&
    rgb.g >= -eps &&
    rgb.g <= 1 + eps &&
    rgb.b >= -eps &&
    rgb.b <= 1 + eps
  );
}

/**
 * Converts OKLCH to gamut-mapped sRGB hex via binary search on chroma.
 */
export function oklchToHex(oklch: OklchColor): string {
  const l = Math.min(1, Math.max(0, oklch.l));
  const h = ((oklch.h % 360) + 360) % 360;
  let low = 0;
  let high = Math.max(0, oklch.c);
  let best = oklchToLinearRgb({ l, c: 0, h });

  if (isInSrgbGamut(oklchToLinearRgb({ l, c: high, h }))) {
    best = oklchToLinearRgb({ l, c: high, h });
  } else {
    for (let i = 0; i < 20; i += 1) {
      const mid = (low + high) / 2;
      const candidate = oklchToLinearRgb({ l, c: mid, h });
      if (isInSrgbGamut(candidate)) {
        best = candidate;
        low = mid;
      } else {
        high = mid;
      }
    }
  }

  return rgbToHex({
    r: linearChannelToSrgb(best.r),
    g: linearChannelToSrgb(best.g),
    b: linearChannelToSrgb(best.b),
  });
}

export function formatOklch(oklch: OklchColor): string {
  return `oklch(${oklch.l.toFixed(4)} ${oklch.c.toFixed(4)} ${oklch.h.toFixed(1)})`;
}

// Perceptually even lightness stops from 50 to 950.
const BRAND_LIGHTNESS: Record<ScaleStep, number> = {
  50: 0.972,
  100: 0.935,
  200: 0.875,
  300: 0.79,
  400: 0.695,
  500: 0.56,
  600: 0.495,
  700: 0.43,
  800: 0.36,
  900: 0.295,
  950: 0.22,
};

// Smooth chroma envelope relative to seed chroma, avoiding muddy pastels and clipped darks.
const BRAND_CHROMA_FACTOR: Record<ScaleStep, number> = {
  50: 0.14,
  100: 0.28,
  200: 0.48,
  300: 0.72,
  400: 0.9,
  500: 1.0,
  600: 1.0,
  700: 0.92,
  800: 0.78,
  900: 0.62,
  950: 0.45,
};

/**
 * Generates an 11-step (50-950) OKLCH brand scale with even perceptual lightness steps.
 * Step 500 preserves the exact user seed hue/chroma while clamping lightness into an accessible band.
 */
export function generateBrandScale(seedHex: string): {
  hex: ColorScale;
  oklch: Record<ScaleStep, OklchColor>;
} {
  const seed = hexToOklch(seedHex);
  const hex = {} as ColorScale;
  const oklch = {} as Record<ScaleStep, OklchColor>;

  for (const step of SCALE_STEPS) {
    const targetL = step === 500 ? Math.min(0.62, Math.max(0.48, seed.l)) : BRAND_LIGHTNESS[step];
    const targetC = seed.c * BRAND_CHROMA_FACTOR[step];
    const color: OklchColor = { l: targetL, c: targetC, h: seed.h };
    oklch[step] = color;
    hex[step] = step === 500 && Math.abs(seed.l - targetL) < 0.04 ? normalizeHex(seedHex) : oklchToHex(color);
  }

  return { hex, oklch };
}

const NEUTRAL_LIGHTNESS: Record<ScaleStep, number> = {
  50: 0.985,
  100: 0.962,
  200: 0.922,
  300: 0.865,
  400: 0.73,
  500: 0.56,
  600: 0.45,
  700: 0.36,
  800: 0.265,
  900: 0.195,
  950: 0.14,
};

// Chroma strictly kept within 0.005 - 0.012 so grays feel cohesive with the brand hue.
const NEUTRAL_CHROMA: Record<ScaleStep, number> = {
  50: 0.005,
  100: 0.006,
  200: 0.007,
  300: 0.008,
  400: 0.01,
  500: 0.011,
  600: 0.011,
  700: 0.01,
  800: 0.009,
  900: 0.007,
  950: 0.005,
};

export function generateTintedNeutrals(seedHex: string): ColorScale {
  const { h } = hexToOklch(seedHex);
  const scale = {} as ColorScale;

  for (const step of SCALE_STEPS) {
    scale[step] = oklchToHex({
      l: NEUTRAL_LIGHTNESS[step],
      c: NEUTRAL_CHROMA[step],
      h,
    });
  }

  return scale;
}

export function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const lr = srgbChannelToLinear(r);
  const lg = srgbChannelToLinear(g);
  const lb = srgbChannelToLinear(b);
  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
}

export function contrastRatio(foregroundHex: string, backgroundHex: string): number {
  const l1 = relativeLuminance(foregroundHex);
  const l2 = relativeLuminance(backgroundHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Composites a translucent foreground (alpha in 0..1) over an opaque background hex.
 */
export function blendOver(foregroundHex: string, alpha: number, backgroundHex: string): string {
  const fg = hexToRgb(foregroundHex);
  const bg = hexToRgb(backgroundHex);
  const a = Math.min(1, Math.max(0, alpha));
  return rgbToHex({
    r: fg.r * a + bg.r * (1 - a),
    g: fg.g * a + bg.g * (1 - a),
    b: fg.b * a + bg.b * (1 - a),
  });
}

export function pickOnSolidColor(backgroundHex: string): '#FFFFFF' | '#0E0E11' {
  const whiteRatio = contrastRatio('#FFFFFF', backgroundHex);
  const darkRatio = contrastRatio('#0E0E11', backgroundHex);
  return whiteRatio >= darkRatio ? '#FFFFFF' : '#0E0E11';
}

export interface AccentContrastReport {
  solidBg: string;
  onSolid: '#FFFFFF' | '#0E0E11';
  onSolidContrast: number;
  lightTextColor: string;
  lightTextContrast: number;
  darkTextColor: string;
  darkTextContrast: number;
  passesUiBoundaryLight: boolean;
  passesUiBoundaryDark: boolean;
  passesAll: boolean;
  warnings: string[];
}

export function validateAccentContrast(seedHex: string): AccentContrastReport {
  const normalizedSeed = normalizeHex(seedHex);
  const { hex } = generateBrandScale(normalizedSeed);
  const solidBg = hex[500];
  const onSolid = pickOnSolidColor(solidBg);
  const onSolidContrast = contrastRatio(onSolid, solidBg);

  // Pick accessible text-on-subtle stops for light and dark themes
  const lightTextColor =
    contrastRatio(hex[600], '#FFFFFF') >= 4.5 ? hex[600] : hex[700];
  const lightTextContrast = contrastRatio(lightTextColor, '#FFFFFF');

  const darkTextColor =
    contrastRatio(hex[300], '#111114') >= 4.5 ? hex[300] : hex[200];
  const darkTextContrast = contrastRatio(darkTextColor, '#111114');

  const passesUiBoundaryLight = contrastRatio(normalizedSeed, '#FFFFFF') >= 3;
  const passesUiBoundaryDark = contrastRatio(normalizedSeed, '#111114') >= 3;

  const warnings: string[] = [];
  if (onSolidContrast < 4.5) {
    warnings.push(
      `Solid button text contrast is ${onSolidContrast.toFixed(2)}:1 (requires at least 4.5:1).`,
    );
  }
  if (lightTextContrast < 4.5) {
    warnings.push(
      `Accent text contrast on light surface is ${lightTextContrast.toFixed(2)}:1 (requires 4.5:1).`,
    );
  }
  if (darkTextContrast < 4.5) {
    warnings.push(
      `Accent text contrast on dark surface is ${darkTextContrast.toFixed(2)}:1 (requires 4.5:1).`,
    );
  }
  if (!passesUiBoundaryLight) {
    warnings.push('Chosen accent color has below 3:1 boundary contrast on light surfaces.');
  }
  if (!passesUiBoundaryDark) {
    warnings.push('Chosen accent color has below 3:1 boundary contrast on dark surfaces.');
  }

  return {
    solidBg,
    onSolid,
    onSolidContrast,
    lightTextColor,
    lightTextContrast,
    darkTextColor,
    darkTextContrast,
    passesUiBoundaryLight,
    passesUiBoundaryDark,
    passesAll: warnings.length === 0,
    warnings,
  };
}
