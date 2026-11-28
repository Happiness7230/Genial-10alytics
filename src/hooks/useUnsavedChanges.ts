import { useCallback, useEffect, useState } from 'react';
import { isSecretKeyName } from '@/lib/security';

export interface UseUnsavedChangesOptions<TDraft extends Record<string, unknown> = Record<string, unknown>> {
  enabled: boolean;
  message?: string | undefined;
  draftStorageKey?: string | undefined;
  draftValue?: TDraft | undefined;
  onRestoreDraft?: ((draft: Partial<TDraft>) => void) | undefined;
}

function stripSecretFields<T extends Record<string, unknown>>(obj: T): Partial<T> {
  const safe: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (isSecretKeyName(key)) continue;
    if (typeof value === 'function' || value instanceof File || value instanceof FileList) {
      continue;
    }
    safe[key] = value;
  }
  return safe as Partial<T>;
}

/**
 * Guards against accidental navigation when a form is dirty and optionally persists
 * non-secret draft values to sessionStorage.
 */
export function useUnsavedChanges<TDraft extends Record<string, unknown> = Record<string, unknown>>({
  enabled,
  message = 'You have unsaved changes. Leave without saving?',
  draftStorageKey,
  draftValue,
  onRestoreDraft,
}: UseUnsavedChangesOptions<TDraft>) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);
  const [hasSavedDraft, setHasSavedDraft] = useState(false);

  // Browser tab / reload guard
  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [enabled]);

  // Check for existing draft on mount
  useEffect(() => {
    if (!draftStorageKey || typeof window === 'undefined') return;
    try {
      const raw = window.sessionStorage.getItem(draftStorageKey);
      setHasSavedDraft(Boolean(raw));
    } catch {
      setHasSavedDraft(false);
    }
  }, [draftStorageKey]);

  // Persist non-secret draft fields when dirty
  useEffect(() => {
    if (!draftStorageKey || !enabled || !draftValue || typeof window === 'undefined') return;
    try {
      const safeDraft = stripSecretFields(draftValue);
      window.sessionStorage.setItem(draftStorageKey, JSON.stringify(safeDraft));
      setHasSavedDraft(true);
    } catch {
      // Ignore storage quota or restricted context errors
    }
  }, [draftStorageKey, draftValue, enabled]);

  const restoreDraft = useCallback(() => {
    if (!draftStorageKey || typeof window === 'undefined') return null;
    try {
      const raw = window.sessionStorage.getItem(draftStorageKey);
      if (!raw) return null;
      const parsed: unknown = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
      const safe = stripSecretFields(parsed as Record<string, unknown>) as Partial<TDraft>;
      onRestoreDraft?.(safe);
      return safe;
    } catch {
      return null;
    }
  }, [draftStorageKey, onRestoreDraft]);

  const clearDraft = useCallback(() => {
    if (!draftStorageKey || typeof window === 'undefined') return;
    try {
      window.sessionStorage.removeItem(draftStorageKey);
      setHasSavedDraft(false);
    } catch {
      // Ignore storage errors
    }
  }, [draftStorageKey]);

  const guardAction = useCallback(
    (action: () => void) => {
      if (!enabled) {
        action();
        return;
      }
      setPendingAction(() => action);
      setConfirmOpen(true);
    },
    [enabled],
  );

  const confirmLeave = useCallback(() => {
    setConfirmOpen(false);
    const fn = pendingAction;
    setPendingAction(null);
    fn?.();
  }, [pendingAction]);

  const cancelLeave = useCallback(() => {
    setConfirmOpen(false);
    setPendingAction(null);
  }, []);

  return {
    confirmOpen,
    setConfirmOpen,
    message,
    guardAction,
    confirmLeave,
    cancelLeave,
    hasSavedDraft,
    restoreDraft,
    clearDraft,
  };
}
