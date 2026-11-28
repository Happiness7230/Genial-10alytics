import { AlertTriangle, Keyboard } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Kbd } from '@/components/ui/Kbd';
import { useRegisteredShortcuts } from '@/hooks/useShortcuts';
import {
  eventToCombo,
  formatShortcutKeys,
  shortcutRegistry,
  type ShortcutScope,
} from '@/lib/shortcuts';

const SCOPE_LABELS: Record<ShortcutScope, string> = {
  global: 'Global',
  navigation: 'Navigation (G then key)',
  table: 'Data tables',
  editor: 'Editor',
};

export function ShortcutsModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const shortcuts = useRegisteredShortcuts();
  const [recordingId, setRecordingId] = useState<string | null>(null);
  const conflicts = shortcutRegistry.detectConflicts();

  useEffect(() => {
    if (!recordingId) return;
    const handleKey = (event: KeyboardEvent) => {
      event.preventDefault();
      event.stopPropagation();
      if (event.key === 'Escape') {
        setRecordingId(null);
        return;
      }
      const combo = eventToCombo(event);
      if (!combo || ['control', 'meta', 'alt', 'shift'].includes(combo)) return;
      shortcutRegistry.rebind(recordingId, combo);
      setRecordingId(null);
    };

    window.addEventListener('keydown', handleKey, { capture: true });
    return () => {
      window.removeEventListener('keydown', handleKey, { capture: true });
    };
  }, [recordingId]);

  const scopes = Array.from(new Set(shortcuts.map((s) => s.scope)));

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setRecordingId(null);
        onOpenChange(next);
      }}
      size="md"
      title={
        <span className="flex items-center gap-2">
          <Keyboard className="h-4 w-4 text-brand-text" aria-hidden="true" />
          <span>Keyboard shortcuts</span>
        </span>
      }
      description="Click any shortcut to rebind it. Press Escape to cancel."
      footer={
        <div className="flex w-full items-center justify-between gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              shortcutRegistry.resetAll();
            }}
          >
            Reset defaults
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              onOpenChange(false);
            }}
          >
            Done
          </Button>
        </div>
      }
    >
      <div className="space-y-5">
        {conflicts.length > 0 ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-warning-border bg-warning-subtle p-3 text-xs text-warning-text"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Shortcut conflict detected on{' '}
              {conflicts.map((c) => c.keys).join(', ')}. Rebind one of the conflicting actions.
            </span>
          </div>
        ) : null}

        {scopes.map((scope) => {
          const groupItems = shortcuts.filter((item) => item.scope === scope);
          return (
            <section key={scope} className="space-y-2">
              <h3 className="text-caption font-semibold uppercase tracking-wider text-text-3">
                {SCOPE_LABELS[scope]}
              </h3>
              <div className="divide-y divide-border-subtle rounded-lg border border-border bg-surface-2/40">
                {groupItems.map((item) => {
                  const isRecording = recordingId === item.id;
                  const keyParts = formatShortcutKeys(item.keys);
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 px-3 py-2 text-sm"
                    >
                      <span className="text-text">{item.label}</span>
                      <button
                        type="button"
                        onClick={() => {
                          setRecordingId(isRecording ? null : item.id);
                        }}
                        className="inline-flex items-center gap-1 rounded-sm px-1.5 py-0.5 hover:bg-overlay-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]"
                      >
                        {isRecording ? (
                          <span className="font-mono text-xs font-medium text-brand-text">
                            Press keys...
                          </span>
                        ) : (
                          keyParts.map((part, idx) => (
                            <span key={`${part}-${idx}`} className="inline-flex items-center gap-1">
                              {idx > 0 ? (
                                <span className="text-caption text-text-3">then</span>
                              ) : null}
                              <Kbd>{part}</Kbd>
                            </span>
                          ))
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </Dialog>
  );
}
