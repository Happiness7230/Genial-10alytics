import { beforeEach, describe, expect, it } from 'vitest';
import {
  applyThemePreferences,
  DEFAULT_UI_PREFERENCES,
  readStoredPreferences,
  savePreferences,
  UI_PREFS_STORAGE_KEY,
} from './theme';

describe('theme & personalization preferences', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.removeAttribute('data-density');
    document.documentElement.removeAttribute('data-accent');
    document.documentElement.removeAttribute('data-reduced-motion');
  });

  it('applies light/dark, density, accent, font scale, and reduced-motion attributes to root', () => {
    const target = document.documentElement;
    const resolved = applyThemePreferences(
      {
        ...DEFAULT_UI_PREFERENCES,
        theme: 'dark',
        density: 'compact',
        accentPreset: 'emerald',
        fontScale: 110,
        reducedMotion: 'reduce',
      },
      target,
    );

    expect(resolved).toBe('dark');
    expect(target.getAttribute('data-theme')).toBe('dark');
    expect(target.getAttribute('data-density')).toBe('compact');
    expect(target.getAttribute('data-accent')).toBe('emerald');
    expect(target.getAttribute('data-reduced-motion')).toBe('true');
    expect(target.style.getPropertyValue('--font-scale')).toBe('1.1');
    expect(target.style.getPropertyValue('--brand-500')).toMatch(/^#[0-9A-F]{6}$/);
  });

  it('persists and recovers Zod-validated preferences safely', () => {
    savePreferences({
      ...DEFAULT_UI_PREFERENCES,
      theme: 'dark',
      density: 'relaxed',
      fontScale: 115,
    });
    const loaded = readStoredPreferences();
    expect(loaded.theme).toBe('dark');
    expect(loaded.density).toBe('relaxed');
    expect(loaded.fontScale).toBe(115);
  });

  it('falls back to defaults on corrupted storage data', () => {
    window.localStorage.setItem(UI_PREFS_STORAGE_KEY, '{"fontScale": 9999, "theme": "invalid"}');
    expect(readStoredPreferences()).toEqual(DEFAULT_UI_PREFERENCES);
  });
});
