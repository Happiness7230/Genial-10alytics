import { z } from 'zod';

export type ShortcutScope = 'global' | 'navigation' | 'table' | 'editor';

export interface ShortcutDefinition {
  id: string;
  label: string;
  description?: string | undefined;
  scope: ShortcutScope;
  defaultKeys: string;
  /** Handler invoked when triggered */
  handler?: (() => void) | undefined;
  /** Optional guard so shortcut only fires when condition holds */
  when?: (() => boolean) | undefined;
}

export interface ShortcutConflict {
  keys: string;
  shortcutIds: string[];
}

const STORAGE_KEY = 'genial.ui.shortcuts';
const overridesSchema = z.record(z.string(), z.string().min(1).max(32));

export const DEFAULT_SHORTCUTS: readonly Omit<ShortcutDefinition, 'handler' | 'when'>[] = [
  { id: 'palette.open', label: 'Open command palette', scope: 'global', defaultKeys: 'mod+k' },
  { id: 'shortcuts.help', label: 'Show keyboard shortcuts', scope: 'global', defaultKeys: '?' },
  { id: 'search.focus', label: 'Focus search', scope: 'global', defaultKeys: '/' },
  { id: 'sidebar.toggle', label: 'Toggle sidebar', scope: 'global', defaultKeys: '[' },
  { id: 'action.create', label: 'Create new item', scope: 'global', defaultKeys: 'c' },
  { id: 'nav.dashboard', label: 'Go to Dashboard', scope: 'navigation', defaultKeys: 'g d' },
  { id: 'nav.users', label: 'Go to Users', scope: 'navigation', defaultKeys: 'g u' },
  { id: 'nav.settings', label: 'Go to Settings', scope: 'navigation', defaultKeys: 'g s' },
  { id: 'nav.design-system', label: 'Go to Design System', scope: 'navigation', defaultKeys: 'g x' },
] as const;

export function normalizeCombo(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .map((chord) =>
      chord
        .split('+')
        .map((part) => {
          if (part === 'cmd' || part === 'ctrl' || part === 'meta') return 'mod';
          return part.trim();
        })
        .sort((a, b) => {
          const order = ['mod', 'alt', 'shift'];
          const ai = order.indexOf(a);
          const bi = order.indexOf(b);
          if (ai !== -1 && bi !== -1) return ai - bi;
          if (ai !== -1) return -1;
          if (bi !== -1) return 1;
          return a.localeCompare(b);
        })
        .join('+'),
    )
    .join(' ');
}

export function eventToCombo(event: KeyboardEvent): string {
  const parts: string[] = [];
  if (event.metaKey || event.ctrlKey) parts.push('mod');
  if (event.altKey) parts.push('alt');
  // Do not prefix shift for shifted punctuation like '?'
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key.toLowerCase();
  if (event.shiftKey && key !== '?') parts.push('shift');
  if (!['control', 'meta', 'alt', 'shift'].includes(key)) {
    parts.push(key === ' ' ? 'space' : key);
  }
  return parts.join('+');
}

export function formatShortcutKeys(combo: string, isMac = false): string[] {
  const tokens = combo.split(/\s+/);
  return tokens.map((chord) =>
    chord
      .split('+')
      .map((part) => {
        if (part === 'mod') return isMac ? '⌘' : 'Ctrl';
        if (part === 'shift') return '⇧';
        if (part === 'alt') return isMac ? '⌥' : 'Alt';
        if (part.length === 1) return part.toUpperCase();
        return part;
      })
      .join(isMac ? '' : '+'),
  );
}

export function isEditableElement(target: EventTarget | null): boolean {
  if (!target || !(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  return (
    tag === 'input' ||
    tag === 'textarea' ||
    tag === 'select' ||
    target.isContentEditable ||
    target.closest('[contenteditable="true"]') !== null
  );
}

class ShortcutRegistry {
  private readonly definitions = new Map<string, ShortcutDefinition>();
  private overrides: Record<string, string> = {};
  private readonly listeners = new Set<() => void>();

  constructor() {
    for (const def of DEFAULT_SHORTCUTS) {
      this.definitions.set(def.id, { ...def });
    }
    this.loadOverrides();
  }

  private loadOverrides(): void {
    if (typeof window === 'undefined') return;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = overridesSchema.safeParse(JSON.parse(raw) as unknown);
      if (parsed.success) {
        this.overrides = parsed.data;
      }
    } catch {
      this.overrides = {};
    }
  }

  private saveOverrides(): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.overrides));
    } catch {
      // ignore storage errors
    }
  }

  private emit(): void {
    for (const listener of this.listeners) listener();
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  register(def: ShortcutDefinition): () => void {
    const existing = this.definitions.get(def.id);
    this.definitions.set(def.id, { ...existing, ...def });
    this.emit();
    return () => {
      const current = this.definitions.get(def.id);
      if (current && current.handler === def.handler) {
        const { handler: _h, when: _w, ...rest } = current;
        this.definitions.set(def.id, rest);
        this.emit();
      }
    };
  }

  getKeys(id: string): string {
    const override = this.overrides[id];
    if (override) return normalizeCombo(override);
    return normalizeCombo(this.definitions.get(id)?.defaultKeys ?? '');
  }

  rebind(id: string, newKeys: string): ShortcutConflict[] {
    const normalized = normalizeCombo(newKeys);
    if (!normalized) return this.detectConflicts();
    this.overrides[id] = normalized;
    this.saveOverrides();
    this.emit();
    return this.detectConflicts();
  }

  resetAll(): void {
    this.overrides = {};
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // ignore
      }
    }
    this.emit();
  }

  list(): (ShortcutDefinition & { keys: string })[] {
    return Array.from(this.definitions.values()).map((def) => ({
      ...def,
      keys: this.getKeys(def.id),
    }));
  }

  detectConflicts(): ShortcutConflict[] {
    const byCombo = new Map<string, string[]>();
    for (const def of this.definitions.values()) {
      const keys = this.getKeys(def.id);
      if (!keys) continue;
      const group = byCombo.get(keys) ?? [];
      group.push(def.id);
      byCombo.set(keys, group);
    }

    const conflicts: ShortcutConflict[] = [];
    for (const [keys, shortcutIds] of byCombo.entries()) {
      if (shortcutIds.length > 1) {
        conflicts.push({ keys, shortcutIds });
      }
    }
    return conflicts;
  }
}

export const shortcutRegistry = new ShortcutRegistry();
