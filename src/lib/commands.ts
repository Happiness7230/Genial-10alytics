import { type ReactNode } from 'react';
import type { Permission } from '@/lib/permissions';

export type CommandGroup = 'Navigation' | 'Actions' | 'Settings' | 'People' | 'Recent';

export interface CommandItem {
  id: string;
  label: string;
  hint?: string | undefined;
  group: CommandGroup;
  keywords?: readonly string[] | undefined;
  shortcutId?: string | undefined;
  shortcut?: string | undefined;
  icon?: ReactNode | undefined;
  permission?: Permission | undefined;
  onSelect: () => void;
}

const RECENTS_STORAGE_KEY = 'genial.ui.recent_commands';
const MAX_RECENTS = 5;

class CommandRegistry {
  private readonly items = new Map<string, CommandItem>();
  private readonly listeners = new Set<() => void>();

  private emit(): void {
    for (const listener of this.listeners) listener();
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  register(item: CommandItem): () => void {
    this.items.set(item.id, item);
    this.emit();
    return () => {
      if (this.items.get(item.id) === item) {
        this.items.delete(item.id);
        this.emit();
      }
    };
  }

  registerMany(list: readonly CommandItem[]): () => void {
    const cleanups = list.map((item) => this.register(item));
    return () => {
      for (const cleanup of cleanups) cleanup();
    };
  }

  list(): CommandItem[] {
    return Array.from(this.items.values());
  }

  recordRecent(id: string): void {
    if (typeof window === 'undefined') return;
    try {
      const current = this.getRecentIds().filter((item) => item !== id);
      const next = [id, ...current].slice(0, MAX_RECENTS);
      window.localStorage.setItem(RECENTS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }

  getRecentIds(): string[] {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(RECENTS_STORAGE_KEY);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.filter((x): x is string => typeof x === 'string')
        : [];
    } catch {
      return [];
    }
  }
}

export const commandRegistry = new CommandRegistry();
