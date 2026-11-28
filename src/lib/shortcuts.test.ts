import { beforeEach, describe, expect, it } from 'vitest';
import { formatShortcutKeys, normalizeCombo, shortcutRegistry } from './shortcuts';

describe('shortcut registry, chords & conflict detection', () => {
  beforeEach(() => {
    window.localStorage.clear();
    shortcutRegistry.resetAll();
  });

  it('normalizes key combinations and formats display labels', () => {
    expect(normalizeCombo('Ctrl+K')).toBe('mod+k');
    expect(normalizeCombo('G   D')).toBe('g d');
    expect(formatShortcutKeys('mod+k', true)).toEqual(['⌘K']);
    expect(formatShortcutKeys('g d', false)).toEqual(['G', 'D']);
  });

  it('allows rebinding and detects conflicts cleanly', () => {
    expect(shortcutRegistry.detectConflicts()).toEqual([]);

    const conflicts = shortcutRegistry.rebind('nav.users', 'g d');
    expect(conflicts).toHaveLength(1);
    expect(conflicts[0]?.keys).toBe('g d');
    expect(conflicts[0]?.shortcutIds).toContain('nav.dashboard');
    expect(conflicts[0]?.shortcutIds).toContain('nav.users');

    shortcutRegistry.resetAll();
    expect(shortcutRegistry.detectConflicts()).toEqual([]);
  });
});
