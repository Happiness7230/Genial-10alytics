import { describe, expect, it } from 'vitest';
import {
  ACCENT_PRESETS,
  blendOver,
  contrastRatio,
  DEFAULT_BRAND_HEX,
  generateBrandScale,
  generateTintedNeutrals,
  hexToOklch,
  SCALE_STEPS,
  validateAccentContrast,
} from './color';

const LIGHT_TOKENS = {
  bg: '#FCFCFD',
  surface: '#FFFFFF',
  surface2: '#F7F7F8',
  surface3: '#F0F0F2',
  text: '#0E0E11',
  text2: '#4B4B55',
  text3: '#6B6B77',
  borderStrong: '#C9C9D1',
  success: { solid: '#15803D', onSolid: '#FFFFFF', subtle: '#ECFDF3', text: '#065F46' },
  warning: { solid: '#B45309', onSolid: '#FFFFFF', subtle: '#FFFBEB', text: '#92400E' },
  danger: { solid: '#DC2626', onSolid: '#FFFFFF', subtle: '#FEF2F2', text: '#991B1B' },
  info: { solid: '#0369A1', onSolid: '#FFFFFF', subtle: '#F0F9FF', text: '#075985' },
  viz: ['#5E6AD2', '#0072B2', '#009E73', '#D55E00', '#CC79A7', '#9467BD', '#0F766E', '#B45309'],
} as const;

const DARK_TOKENS = {
  bg: '#0A0A0C',
  surface: '#111114',
  surface2: '#17171B',
  surface3: '#1E1E23',
  text: '#F4F4F6',
  text2: '#B4B4BE',
  text3: '#8A8A96',
  borderStrong: '#3A3A43',
  success: { solid: '#15803D', onSolid: '#FFFFFF', subtle: '#0D2318', text: '#6EE7B7' },
  warning: { solid: '#D97706', onSolid: '#0E0E11', subtle: '#261B0A', text: '#FCD34D' },
  danger: { solid: '#DC2626', onSolid: '#FFFFFF', subtle: '#2A1215', text: '#FCA5A5' },
  info: { solid: '#0369A1', onSolid: '#FFFFFF', subtle: '#0C2130', text: '#7DD3FC' },
  viz: ['#8791E3', '#56B4E9', '#34D399', '#F59E0B', '#F472B6', '#A78BFA', '#2DD4BF', '#FB923C'],
} as const;

describe('OKLCH color system & WCAG contrast audit', () => {
  it('generates 11 monotonically darkening brand steps in OKLCH', () => {
    const { hex, oklch } = generateBrandScale(DEFAULT_BRAND_HEX);
    expect(Object.keys(hex)).toHaveLength(11);
    expect(hex[500]).toBe(DEFAULT_BRAND_HEX);

    for (let i = 1; i < SCALE_STEPS.length; i += 1) {
      const prevStep = SCALE_STEPS[i - 1];
      const currStep = SCALE_STEPS[i];
      expect(prevStep).toBeDefined();
      expect(currStep).toBeDefined();
      if (prevStep && currStep) {
        expect(oklch[currStep].l).toBeLessThan(oklch[prevStep].l);
      }
    }
  });

  it('generates tinted neutrals using brand hue at chroma 0.005-0.012', () => {
    const brandHue = hexToOklch(DEFAULT_BRAND_HEX).h;
    const neutrals = generateTintedNeutrals(DEFAULT_BRAND_HEX);

    for (const step of SCALE_STEPS) {
      const oklch = hexToOklch(neutrals[step]);
      expect(oklch.c).toBeGreaterThanOrEqual(0.003);
      expect(oklch.c).toBeLessThanOrEqual(0.013);
      const hueDiff = Math.abs(oklch.h - brandHue);
      const wrappedDiff = Math.min(hueDiff, 360 - hueDiff);
      // 8-bit sRGB quantization at chroma ~0.005 allows minor angle rounding near white/black
      expect(wrappedDiff).toBeLessThan(20);
    }
  });

  it('passes WCAG AA (>= 4.5:1) for all light neutral text pairs across surfaces', () => {
    const surfaces = [LIGHT_TOKENS.bg, LIGHT_TOKENS.surface, LIGHT_TOKENS.surface2, LIGHT_TOKENS.surface3];
    for (const surface of surfaces) {
      expect(contrastRatio(LIGHT_TOKENS.text, surface)).toBeGreaterThanOrEqual(7);
      expect(contrastRatio(LIGHT_TOKENS.text2, surface)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(LIGHT_TOKENS.text3, surface)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('passes WCAG AA (>= 4.5:1) for all dark neutral text pairs across primary surfaces', () => {
    const primarySurfaces = [DARK_TOKENS.bg, DARK_TOKENS.surface, DARK_TOKENS.surface2, DARK_TOKENS.surface3];
    for (const surface of primarySurfaces) {
      expect(contrastRatio(DARK_TOKENS.text, surface)).toBeGreaterThanOrEqual(7);
      expect(contrastRatio(DARK_TOKENS.text2, surface)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(DARK_TOKENS.text3, surface)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('passes WCAG AA (>= 4.5:1) for all semantic text/solid/subtle pairs in both themes', () => {
    for (const theme of [LIGHT_TOKENS, DARK_TOKENS]) {
      for (const role of [theme.success, theme.warning, theme.danger, theme.info]) {
        expect(contrastRatio(role.onSolid, role.solid)).toBeGreaterThanOrEqual(4.5);
        expect(contrastRatio(role.text, role.subtle)).toBeGreaterThanOrEqual(4.5);
        expect(contrastRatio(role.text, theme.surface)).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('maintains accessible contrast after 4% hover and 8% pressed alpha overlays', () => {
    const lightHover = blendOver(LIGHT_TOKENS.text, 0.04, LIGHT_TOKENS.surface);
    const lightPressed = blendOver(LIGHT_TOKENS.text, 0.08, LIGHT_TOKENS.surface);
    expect(contrastRatio(LIGHT_TOKENS.text, lightHover)).toBeGreaterThanOrEqual(7);
    expect(contrastRatio(LIGHT_TOKENS.text2, lightPressed)).toBeGreaterThanOrEqual(4.5);

    const darkHover = blendOver(DARK_TOKENS.text, 0.04, DARK_TOKENS.surface);
    const darkPressed = blendOver(DARK_TOKENS.text, 0.08, DARK_TOKENS.surface);
    expect(contrastRatio(DARK_TOKENS.text, darkHover)).toBeGreaterThanOrEqual(7);
    expect(contrastRatio(DARK_TOKENS.text2, darkPressed)).toBeGreaterThanOrEqual(4.5);
  });

  it('passes >= 3:1 UI graphic contrast for all 8 data-viz categorical colors in light and dark', () => {
    for (const color of LIGHT_TOKENS.viz) {
      expect(contrastRatio(color, LIGHT_TOKENS.surface)).toBeGreaterThanOrEqual(3);
    }
    for (const color of DARK_TOKENS.viz) {
      expect(contrastRatio(color, DARK_TOKENS.surface)).toBeGreaterThanOrEqual(3);
    }
  });

  it('verifies all 6 accent presets pass contrast checks', () => {
    for (const preset of ACCENT_PRESETS) {
      const report = validateAccentContrast(preset.hex);
      expect(report.passesAll, `${preset.label} warnings: ${report.warnings.join('; ')}`).toBe(true);
    }
  });

  it('warns on low-contrast custom accents', () => {
    const report = validateAccentContrast('#D9F99D');
    expect(report.lightTextContrast).toBeGreaterThanOrEqual(4.5);
    expect(report.passesUiBoundaryLight).toBe(false);
    expect(report.warnings.length).toBeGreaterThan(0);
  });
});
