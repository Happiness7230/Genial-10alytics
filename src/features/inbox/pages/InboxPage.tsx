import { Send } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { SafeHtml } from '@/components/shared/SafeHtml';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { RichTextEditor } from '@/components/ui/RichTextEditor';
import { SearchInput } from '@/components/ui/SearchInput';
import { SplitPane } from '@/components/ui/SplitPane';
import { cn } from '@/lib/cn';

interface ThreadMessage {
  id: string;
  sender: string;
  bodyHtml: string;
  sentAt: string;
  self?: boolean;
}

interface InboxThread {
  id: string;
  participant: string;
  subject: string;
  unread: boolean;
  messages: ThreadMessage[];
}

const INITIAL_THREADS: InboxThread[] = [
  {
    id: 'thr-1',
    participant: 'Grace Hopper',
    subject: 'EU Central edge rollout verification',
    unread: true,
    messages: [
      {
        id: 'm1',
        sender: 'Grace Hopper',
        bodyHtml: '<p>Latency dropped from 24ms to <strong>15ms</strong> after tonight’s deploy.</p>',
        sentAt: '08:14',
      },
      {
        id: 'm2',
        sender: 'Ada Lovelace',
        bodyHtml: '<p>Confirmed on the dashboard telemetry map. Let’s close the ticket.</p>',
        sentAt: '08:19',
        self: true,
      },
    ],
  },
  {
    id: 'thr-2',
    participant: 'Alan Turing',
    subject: 'Strict CSP header audit',
    unread: false,
    messages: [
      {
        id: 'm3',
        sender: 'Alan Turing',
        bodyHtml: '<p>All Trusted Types and nonces passed in staging.</p>',
        sentAt: 'Yesterday',
      },
    ],
  },
];

export function InboxPage() {
  const [threads, setThreads] = useState<InboxThread[]>(INITIAL_THREADS);
  const [selectedId, setSelectedId] = useState<string>(INITIAL_THREADS[0]?.id ?? '');
  const [query, setQuery] = useState('');
  const [replyHtml, setReplyHtml] = useState('');

  const filteredThreads = useMemo(() => {
    const clean = query.trim().toLowerCase();
    if (!clean) return threads;
    return threads.filter(
      (t) =>
        t.participant.toLowerCase().includes(clean) ||
        t.subject.toLowerCase().includes(clean),
    );
  }, [query, threads]);

  const activeThread = threads.find((t) => t.id === selectedId) ?? filteredThreads[0] ?? null;

  const sendReply = () => {
    if (!activeThread) return;
    const stripped = replyHtml.replace(/<[^>]+>/g, '').trim();
    if (!stripped) return;

    const newMsg: ThreadMessage = {
      id: `m_${Date.now()}`,
      sender: 'Ada Lovelace',
      bodyHtml: replyHtml,
      sentAt: 'Just now',
      self: true,
    };

    setThreads((prev) =>
      prev.map((thr) =>
        thr.id === activeThread.id
          ? { ...thr, unread: false, messages: [...thr.messages, newMsg] }
          : thr,
      ),
    );
    setReplyHtml('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inbox"
        description="Sanitized team conversations with threaded context and rich formatting."
      />

      <SplitPane
        defaultRatio={34}
        minRatio={25}
        maxRatio={50}
        className="min-h-[540px] rounded-xl border border-border bg-surface shadow-e1"
        first={
          <div className="flex h-full flex-col border-e border-border-subtle">
            <div className="border-b border-border-subtle p-3">
              <SearchInput placeholder="Filter threads..." value={query} onImmediateChange={setQuery} />
            </div>

            <div className="divide-y divide-border-subtle overflow-y-auto">
              {filteredThreads.map((thr) => {
                const isSelected = thr.id === activeThread?.id;
                return (
                  <button
                    key={thr.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(thr.id);
                      setThreads((prev) =>
                        prev.map((item) =>
                          item.id === thr.id ? { ...item, unread: false } : item,
                        ),
                      );
                    }}
                    className={cn(
                      'flex w-full items-start gap-3 p-3.5 text-start transition-colors hover:bg-overlay-hover',
                      isSelected && 'bg-brand-subtle/40',
                    )}
                  >
                    <Avatar name={thr.participant} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-semibold text-text">
                          {thr.participant}
                        </span>
                        {thr.unread ? <Badge tone="brand" size="sm">New</Badge> : null}
                      </div>
                      <p className="mt-0.5 truncate text-xs text-text-2">{thr.subject}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        }
        second={
          activeThread ? (
            <div className="flex h-full flex-col justify-between">
              <header className="border-b border-border-subtle px-5 py-3.5">
                <h2 className="text-sm font-semibold text-text">{activeThread.subject}</h2>
                <p className="text-xs text-text-3">Conversation with {activeThread.participant}</p>
              </header>

              <div className="flex-1 space-y-4 overflow-y-auto p-5">
                {activeThread.messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn('flex flex-col gap-1', msg.self ? 'items-end' : 'items-start')}
                  >
                    <div className="flex items-center gap-2 text-caption text-text-3">
                      <span className="font-medium text-text-2">{msg.sender}</span>
                      <span>{msg.sentAt}</span>
                    </div>
                    <div
                      className={cn(
                        'max-w-lg rounded-xl border px-3.5 py-2.5 text-sm',
                        msg.self
                          ? 'border-brand-border bg-brand-subtle text-text'
                          : 'border-border bg-surface-2 text-text',
                      )}
                    >
                      <SafeHtml html={msg.bodyHtml} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-2 border-t border-border-subtle p-4">
                <RichTextEditor
                  minHeight={88}
                  placeholder={`Reply to ${activeThread.participant}...`}
                  value={replyHtml}
                  onChange={setReplyHtml}
                />
                <div className="flex justify-end">
                  <Button
                    type="button"
                    size="sm"
                    rightIcon={<Send className="h-3.5 w-3.5" />}
                    onClick={sendReply}
                  >
                    Send reply
                  </Button>
                </div>
              </div>
            </div>
          ) : null
        }
      />
    </div>
  );
}
