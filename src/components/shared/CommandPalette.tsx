import * as RadixDialog from '@radix-ui/react-dialog';
import { Command } from 'cmdk';
import { CornerDownLeft, Search, User } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Kbd } from '@/components/ui/Kbd';
import { Spinner } from '@/components/ui/Spinner';
import { useAuth } from '@/hooks/useAuth';
import { useDebouncedCallback } from '@/hooks/useDebouncedCallback';
import { useIsMobile } from '@/hooks/useMediaQuery';
import { cn } from '@/lib/cn';
import { commandRegistry, type CommandGroup, type CommandItem } from '@/lib/commands';
import { formatShortcutKeys, shortcutRegistry } from '@/lib/shortcuts';

export interface AsyncCommandResult {
  id: string;
  label: string;
  hint?: string | undefined;
  type: 'search' | 'person';
  onSelect: () => void;
}

export interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAsyncSearch?:
    | ((query: string, mode: 'all' | 'people', signal: AbortSignal) => Promise<AsyncCommandResult[]>)
    | undefined;
}

function highlightMatch(label: string, query: string) {
  const clean = query.replace(/^[>@]/, '').trim();
  if (!clean) return label;
  const idx = label.toLowerCase().indexOf(clean.toLowerCase());
  if (idx < 0) return label;
  return (
    <>
      {label.slice(0, idx)}
      <mark className="rounded-xs bg-brand-subtle px-0.5 text-brand-text">
        {label.slice(idx, idx + clean.length)}
      </mark>
      {label.slice(idx + clean.length)}
    </>
  );
}

const GROUP_ORDER: readonly CommandGroup[] = ['Recent', 'Navigation', 'Actions', 'Settings'];

export function CommandPalette({
  open,
  onOpenChange,
  onAsyncSearch,
}: CommandPaletteProps) {
  const { can } = useAuth();
  const isMobile = useIsMobile();
  const [search, setSearch] = useState('');
  const [commands, setCommands] = useState<CommandItem[]>(() => commandRegistry.list());
  const [asyncResults, setAsyncResults] = useState<AsyncCommandResult[]>([]);
  const [loading, setLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    setCommands(commandRegistry.list());
    return commandRegistry.subscribe(() => {
      setCommands(commandRegistry.list());
    });
  }, []);

  useEffect(() => {
    if (!open) {
      setSearch('');
      setAsyncResults([]);
      abortRef.current?.abort();
    }
  }, [open]);

  const { run: debouncedAsync } = useDebouncedCallback((rawQuery: string) => {
    if (!onAsyncSearch) return;
    const isPeopleMode = rawQuery.startsWith('@');
    const clean = rawQuery.replace(/^[>@]/, '').trim();
    if (clean.length < 2) {
      setAsyncResults([]);
      setLoading(false);
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    void onAsyncSearch(clean, isPeopleMode ? 'people' : 'all', controller.signal)
      .then((res) => {
        if (!controller.signal.aborted) {
          setAsyncResults(res);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setAsyncResults([]);
          setLoading(false);
        }
      });
  }, 180);

  const permittedCommands = useMemo(
    () => commands.filter((item) => !item.permission || can(item.permission)),
    [can, commands],
  );

  const recentCommands = useMemo(() => {
    const recentIds = commandRegistry.getRecentIds();
    return recentIds
      .map((id) => permittedCommands.find((cmd) => cmd.id === id))
      .filter((cmd): cmd is CommandItem => Boolean(cmd));
  }, [permittedCommands]);

  const commandModeOnly = search.startsWith('>');
  const peopleModeOnly = search.startsWith('@');
  const filterQuery = search.replace(/^[>@]/, '').trim();

  const runItem = (id: string, action: () => void) => {
    commandRegistry.recordRecent(id);
    onOpenChange(false);
    action();
  };

  return (
    <RadixDialog.Root open={open} onOpenChange={onOpenChange}>
      <RadixDialog.Portal>
        <RadixDialog.Overlay className="fixed inset-0 z-50 bg-[color:var(--backdrop)] backdrop-blur-[2px]" />
        <RadixDialog.Content
          aria-label="Command palette"
          className={cn(
            'fixed z-50 flex flex-col overflow-hidden border border-border bg-surface shadow-e5 focus:outline-none',
            isMobile
              ? 'inset-x-0 bottom-0 top-10 rounded-t-2xl'
              : 'left-1/2 top-[14vh] w-[calc(100vw-32px)] max-w-[640px] max-h-[480px] -translate-x-1/2 rounded-2xl',
          )}
        >
          <RadixDialog.Title className="sr-only">Command palette</RadixDialog.Title>
          <Command
            shouldFilter={false}
            className="flex min-h-0 flex-1 flex-col"
          >
            <div className="flex h-12 shrink-0 items-center gap-2.5 border-b border-border px-4">
              <Search className="h-4 w-4 shrink-0 text-text-3" aria-hidden="true" />
              <Command.Input
                value={search}
                onValueChange={(val) => {
                  setSearch(val);
                  if (onAsyncSearch) debouncedAsync(val);
                }}
                placeholder="Type a command (>), @person, or search..."
                className="h-full w-full bg-transparent text-sm text-text placeholder:text-text-3 focus:outline-none"
              />
              {loading ? <Spinner size="xs" label="Searching" /> : null}
              <Kbd>Esc</Kbd>
            </div>

            <Command.List className="min-h-0 flex-1 overflow-y-auto p-2">
              <Command.Empty className="py-10 text-center text-sm text-text-3">
                No matching commands or results.
              </Command.Empty>

              {!search && recentCommands.length > 0 ? (
                <Command.Group
                  heading="Recent"
                  className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-caption [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-text-3"
                >
                  {recentCommands.map((item) => (
                    <Command.Item
                      key={`recent-${item.id}`}
                      value={`recent-${item.id}`}
                      onSelect={() => {
                        runItem(item.id, item.onSelect);
                      }}
                      className="flex h-10 cursor-pointer items-center justify-between gap-3 rounded-md px-2.5 text-sm text-text aria-selected:bg-overlay-hover max-sm:h-12"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        {item.icon ? (
                          <span aria-hidden="true" className="text-text-3">
                            {item.icon}
                          </span>
                        ) : null}
                        <span className="truncate font-medium">{item.label}</span>
                      </span>
                      {item.hint ? (
                        <span className="truncate text-xs text-text-3">{item.hint}</span>
                      ) : null}
                    </Command.Item>
                  ))}
                </Command.Group>
              ) : null}

              {!peopleModeOnly &&
                GROUP_ORDER.filter((g) => g !== 'Recent').map((groupName) => {
                  if (commandModeOnly && groupName === 'Navigation') return null;
                  const matching = permittedCommands.filter((item) => {
                    if (item.group !== groupName) return false;
                    if (!filterQuery) return true;
                    const hay = `${item.label} ${item.hint ?? ''} ${(item.keywords ?? []).join(' ')}`.toLowerCase();
                    return hay.includes(filterQuery.toLowerCase());
                  });
                  if (matching.length === 0) return null;

                  return (
                    <Command.Group
                      key={groupName}
                      heading={groupName}
                      className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-caption [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-text-3"
                    >
                      {matching.map((item) => {
                        const combo = item.shortcutId
                          ? shortcutRegistry.getKeys(item.shortcutId)
                          : item.shortcut;
                        const parts = combo ? formatShortcutKeys(combo) : [];

                        return (
                          <Command.Item
                            key={item.id}
                            value={item.id}
                            onSelect={() => {
                              runItem(item.id, item.onSelect);
                            }}
                            className="flex h-10 cursor-pointer items-center justify-between gap-3 rounded-md px-2.5 text-sm text-text aria-selected:bg-overlay-hover max-sm:h-12"
                          >
                            <span className="flex min-w-0 items-center gap-2.5">
                              {item.icon ? (
                                <span aria-hidden="true" className="text-text-3">
                                  {item.icon}
                                </span>
                              ) : null}
                              <span className="truncate font-medium">
                                {highlightMatch(item.label, search)}
                              </span>
                              {item.hint ? (
                                <span className="hidden truncate text-xs text-text-3 sm:inline">
                                  {item.hint}
                                </span>
                              ) : null}
                            </span>

                            {parts.length > 0 ? (
                              <span className="flex shrink-0 items-center gap-1">
                                {parts.map((part, idx) => (
                                  <Kbd key={`${part}-${idx}`}>{part}</Kbd>
                                ))}
                              </span>
                            ) : null}
                          </Command.Item>
                        );
                      })}
                    </Command.Group>
                  );
                })}

              {asyncResults.length > 0 ? (
                <Command.Group
                  heading={peopleModeOnly ? 'People' : 'Search results'}
                  className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-caption [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-text-3"
                >
                  {asyncResults.map((res) => (
                    <Command.Item
                      key={res.id}
                      value={res.id}
                      onSelect={() => {
                        runItem(res.id, res.onSelect);
                      }}
                      className="flex h-10 cursor-pointer items-center justify-between gap-3 rounded-md px-2.5 text-sm text-text aria-selected:bg-overlay-hover max-sm:h-12"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        {res.type === 'person' ? (
                          <User className="h-4 w-4 text-text-3" aria-hidden="true" />
                        ) : (
                          <Search className="h-4 w-4 text-text-3" aria-hidden="true" />
                        )}
                        <span className="truncate font-medium">
                          {highlightMatch(res.label, search)}
                        </span>
                      </span>
                      {res.hint ? (
                        <span className="truncate text-xs text-text-3">{res.hint}</span>
                      ) : null}
                    </Command.Item>
                  ))}
                </Command.Group>
              ) : null}
            </Command.List>

            <footer className="flex shrink-0 items-center justify-between border-t border-border bg-surface-2/60 px-4 py-2 text-caption text-text-3">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <Kbd>&gt;</Kbd> Commands
                </span>
                <span className="inline-flex items-center gap-1">
                  <Kbd>@</Kbd> People
                </span>
              </div>
              <span className="inline-flex items-center gap-1">
                <CornerDownLeft className="h-3 w-3" aria-hidden="true" /> Select
              </span>
            </footer>
          </Command>
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}
