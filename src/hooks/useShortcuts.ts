import { useEffect, useRef, useState } from 'react';
import {
  eventToCombo,
  isEditableElement,
  shortcutRegistry,
  type ShortcutDefinition,
} from '@/lib/shortcuts';

export function useShortcut(
  id: string,
  handler: () => void,
  options?: {
    label?: string | undefined;
    scope?: ShortcutDefinition['scope'] | undefined;
    defaultKeys?: string | undefined;
    when?: (() => boolean) | undefined;
  },
): void {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  const whenRef = useRef(options?.when);
  whenRef.current = options?.when;

  useEffect(() => {
    const def: ShortcutDefinition = {
      id,
      label: options?.label ?? id,
      scope: options?.scope ?? 'global',
      defaultKeys: options?.defaultKeys ?? '',
      handler: () => {
        handlerRef.current();
      },
      when: () => (whenRef.current ? whenRef.current() : true),
    };
    return shortcutRegistry.register(def);
  }, [id, options?.defaultKeys, options?.label, options?.scope]);
}

export function useRegisteredShortcuts() {
  const [items, setItems] = useState(() => shortcutRegistry.list());
  useEffect(() => {
    setItems(shortcutRegistry.list());
    return shortcutRegistry.subscribe(() => {
      setItems(shortcutRegistry.list());
    });
  }, []);
  return items;
}

/**
 * Mounts a single global keyboard listener that handles single-key shortcuts and 2-key chords (e.g., "g d").
 */
export function useGlobalShortcutListener(): void {
  const pendingPrefixRef = useRef<{ key: string; timer: ReturnType<typeof setTimeout> } | null>(null);

  useEffect(() => {
    const clearPrefix = () => {
      if (pendingPrefixRef.current) {
        clearTimeout(pendingPrefixRef.current.timer);
        pendingPrefixRef.current = null;
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return;

      const combo = eventToCombo(event);
      if (!combo) return;

      // Allow mod+k even inside inputs; block non-mod shortcuts when typing
      const hasModifier = combo.includes('mod+') || combo.includes('alt+');
      if (!hasModifier && isEditableElement(event.target)) {
        return;
      }

      const registered = shortcutRegistry.list();
      const prefix = pendingPrefixRef.current?.key;

      if (prefix) {
        const chord = `${prefix} ${combo}`;
        const chordMatch = registered.find(
          (item) => item.keys === chord && item.handler && (!item.when || item.when()),
        );
        clearPrefix();
        if (chordMatch?.handler) {
          event.preventDefault();
          chordMatch.handler();
          return;
        }
      }

      // Check if combo starts a two-key chord
      if (!hasModifier) {
        const startsChord = registered.some(
          (item) =>
            item.keys.startsWith(`${combo} `) && item.handler && (!item.when || item.when()),
        );
        if (startsChord) {
          const timer = setTimeout(clearPrefix, 900);
          pendingPrefixRef.current = { key: combo, timer };
          return;
        }
      }

      const directMatch = registered.find(
        (item) => item.keys === combo && item.handler && (!item.when || item.when()),
      );
      if (directMatch?.handler) {
        event.preventDefault();
        directMatch.handler();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      clearPrefix();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);
}
