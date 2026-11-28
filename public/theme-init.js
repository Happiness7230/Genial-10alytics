(function () {
  'use strict';

  var STORAGE_KEY = 'genial.ui.prefs';
  var PRESETS = {
    indigo: '#5E6AD2',
    blue: '#2563EB',
    emerald: '#059669',
    amber: '#B45309',
    rose: '#E11D48',
    violet: '#7C3AED',
  };

  var prefs = {
    theme: 'system',
    density: 'comfortable',
    accentPreset: 'indigo',
    customAccentHex: '#5E6AD2',
    fontScale: 100,
    reducedMotion: 'system',
  };

  try {
    var raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        if (parsed.theme === 'light' || parsed.theme === 'dark' || parsed.theme === 'system') {
          prefs.theme = parsed.theme;
        }
        if (
          parsed.density === 'comfortable' ||
          parsed.density === 'compact' ||
          parsed.density === 'relaxed'
        ) {
          prefs.density = parsed.density;
        }
        if (typeof parsed.accentPreset === 'string' && (PRESETS[parsed.accentPreset] || parsed.accentPreset === 'custom')) {
          prefs.accentPreset = parsed.accentPreset;
        }
        if (typeof parsed.customAccentHex === 'string' && /^#[0-9a-fA-F]{6}$/.test(parsed.customAccentHex)) {
          prefs.customAccentHex = parsed.customAccentHex;
        }
        if (typeof parsed.fontScale === 'number' && parsed.fontScale >= 90 && parsed.fontScale <= 120) {
          prefs.fontScale = parsed.fontScale;
        }
        if (
          parsed.reducedMotion === 'system' ||
          parsed.reducedMotion === 'reduce' ||
          parsed.reducedMotion === 'no-preference'
        ) {
          prefs.reducedMotion = parsed.reducedMotion;
        }
      }
    }
  } catch (_e) {
    // Fallback safely to defaults
  }

  var resolvedTheme = prefs.theme;
  if (resolvedTheme === 'system') {
    resolvedTheme =
      window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
  }

  var reduced =
    prefs.reducedMotion === 'reduce' ||
    (prefs.reducedMotion === 'system' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  var root = document.documentElement;
  root.setAttribute('data-theme', resolvedTheme);
  root.setAttribute('data-density', prefs.density);
  root.setAttribute('data-accent', prefs.accentPreset);
  root.setAttribute('data-reduced-motion', reduced ? 'true' : 'false');
  root.style.colorScheme = resolvedTheme;
  root.style.setProperty('--font-scale', String(prefs.fontScale / 100));
})();
