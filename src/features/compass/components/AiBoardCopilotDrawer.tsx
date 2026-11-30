import {
  Bot,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  FileText,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { Input } from '@/components/ui/Input';
import { cn } from '@/lib/cn';
import { useCopilotStore, type CompassScreenContext } from '../store/copilotStore';
import {
  generateCopilotResponse,
  type CopilotBriefResponse,
} from '../utils/groundedCopilotEngine';

interface ConversationTurn {
  id: string;
  prompt: string;
  response: CopilotBriefResponse;
}

const DEFAULT_FALLBACK_CONTEXT: CompassScreenContext = {
  screenId: 'shock-recovery',
  screenTitle: 'Capacity Compass Overview',
  boardQuestion: 'Cross-System Executive Capacity Brief',
  activeFilters: { scope: 'Global UK & EU Benchmark' },
  kpis: [
    { label: 'UK ICU Occupancy Peak', value: '91.6%', source: 'numbers.json (02_shock_recovery)' },
    { label: 'ED 4-Hour Trough', value: '67.5%', source: 'numbers.json (02_shock_recovery)' },
    { label: 'Vacancy–Burnout r', value: '0.58', source: 'numbers.json (05_workforce)' },
    { label: 'Top Waste-Risk Index', value: '7.74 (South Korea)', source: 'numbers.json (09_waste_risk)' },
  ],
  metricsSummary: {
    uk_icu_peak_val: 91.6,
    uk_ed_trough_val: 67.5,
    vacancy_burnout_corr: 0.58,
    uk_peak_burnout_val: 74.1,
    top_waste_index: 7.74,
    uk_avg_spend: 4758,
    eu_avg_spend: 5544,
    spend_gap: -786,
  },
  sampleRows: [],
};

const QUICK_PROMPTS_BY_SCREEN: Record<CompassScreenContext['screenId'], readonly string[]> = {
  'shock-recovery': [
    'Generate 30-60-90 Day Board Memo',
    'Where should we spend £5M first?',
    "Why didn't ED recover after COVID?",
    'Summarize active filtered metrics',
  ],
  'workforce-strain': [
    'Generate 30-60-90 Day Board Memo',
    'Where should we spend £5M first?',
    'Should we prioritize hiring or retention?',
    'Summarize active filtered metrics',
  ],
  'efficiency-levers': [
    'Generate 30-60-90 Day Board Memo',
    'Where should we spend £5M first?',
    'Which efficiency lever yields fastest savings?',
    'Summarize active filtered metrics',
  ],
};

function formatBriefAsMarkdown(prompt: string, brief: CopilotBriefResponse): string {
  const lines = [
    `# ${brief.title}`,
    `**Prompt:** ${prompt}`,
    '',
    brief.summary,
    '',
    ...brief.sections.flatMap((sec) => [
      `## ${sec.heading}`,
      ...sec.bullets.map((b) => `- ${b}`),
      '',
    ]),
    '## Grounded Citations',
    ...brief.citations.map((c) => `- [${c.id}] ${c.metric}: ${c.value} (${c.source})`),
  ];
  return lines.join('\n');
}

export function AiCopilotButton({
  className,
  label = 'Ask AI Copilot',
}: {
  className?: string | undefined;
  label?: string | undefined;
}) {
  const openWithPrompt = useCopilotStore((s) => s.openWithPrompt);

  return (
    <Button
      type="button"
      size="sm"
      variant="primary"
      leftIcon={<Sparkles className="h-3.5 w-3.5" aria-hidden="true" />}
      onClick={() => {
        openWithPrompt();
      }}
      className={cn('shadow-xs', className)}
    >
      {label}
    </Button>
  );
}

export function AiBoardCopilotLauncher() {
  const isOpen = useCopilotStore((s) => s.isOpen);
  const setOpen = useCopilotStore((s) => s.setOpen);

  if (isOpen) return null;

  return (
    <div className="no-print fixed bottom-20 end-16 z-40 lg:bottom-3.5 lg:end-[68px]">
      <button
        type="button"
        onClick={() => {
          setOpen(true);
        }}
        aria-label="Open AI Board Copilot"
        className="group inline-flex items-center gap-2 rounded-full border border-brand-border bg-brand px-4 py-2.5 text-xs font-semibold text-brand-foreground shadow-e4 transition-all hover:scale-[1.02] hover:shadow-e5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]"
      >
        <Sparkles className="h-4 w-4 transition-transform group-hover:rotate-12" aria-hidden="true" />
        <span>Ask AI Copilot</span>
      </button>
    </div>
  );
}

export function AiBoardCopilotDrawer() {
  const isOpen = useCopilotStore((s) => s.isOpen);
  const setOpen = useCopilotStore((s) => s.setOpen);
  const pendingPrompt = useCopilotStore((s) => s.pendingPrompt);
  const clearPendingPrompt = useCopilotStore((s) => s.clearPendingPrompt);
  const activeContext = useCopilotStore((s) => s.activeContext);

  const ctx = activeContext ?? DEFAULT_FALLBACK_CONTEXT;

  const [query, setQuery] = useState('');
  const [turns, setTurns] = useState<ConversationTurn[]>([]);
  const [showContextJson, setShowContextJson] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const submitPrompt = useCallback(
    (rawPrompt: string) => {
      const clean = rawPrompt.trim();
      if (!clean) return;
      const response = generateCopilotResponse(clean, ctx);
      setTurns((prev) => [
        ...prev,
        {
          id: `turn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          prompt: clean,
          response,
        },
      ]);
      setQuery('');
    },
    [ctx],
  );

  useEffect(() => {
    if (isOpen && pendingPrompt) {
      submitPrompt(pendingPrompt);
      clearPendingPrompt();
    }
  }, [clearPendingPrompt, isOpen, pendingPrompt, submitPrompt]);

  const quickPrompts = useMemo(
    () => QUICK_PROMPTS_BY_SCREEN[ctx.screenId],
    [ctx.screenId],
  );

  const activeFilterPills = useMemo(
    () => Object.entries(ctx.activeFilters).filter(([, v]) => v.trim().length > 0),
    [ctx.activeFilters],
  );

  return (
    <Drawer
      open={isOpen}
      onOpenChange={setOpen}
      side="right"
      size="md"
      title={
        <span className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-brand-subtle text-brand-text">
            <Bot className="h-4 w-4" aria-hidden="true" />
          </span>
          <span>AI Board Copilot</span>
        </span>
      }
      description="Grounded decision briefs synthesized strictly from the active screen's filtered JSON metrics."
      footer={
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitPrompt(query);
          }}
          className="flex w-full items-center gap-2"
        >
          <div className="min-w-0 flex-1">
            <Input
              size="sm"
              aria-label="Ask AI Board Copilot"
              placeholder='Ask e.g. "Where should we spend £5M first?"'
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
              }}
            />
          </div>
          <Button
            type="submit"
            size="sm"
            variant="primary"
            disabled={!query.trim()}
            rightIcon={<Send className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            Ask
          </Button>
        </form>
      }
    >
      <div className="space-y-4">
        {/* Grounding Status Bar */}
        <div className="rounded-xl border border-border bg-surface-2/70 p-3 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-text">
              <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <span>Strict Grounding Active · {ctx.screenTitle}</span>
            </span>
            <Badge tone="success" size="sm">
              Zero-Hallucination
            </Badge>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {activeFilterPills.map(([key, val]) => (
              <Badge key={key} tone="neutral" size="sm" className="font-mono text-[11px]">
                {key}: {val}
              </Badge>
            ))}
          </div>

          <div className="pt-1">
            <button
              type="button"
              onClick={() => {
                setShowContextJson((prev) => !prev);
              }}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-brand-text hover:underline"
            >
              {showContextJson ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
              <span>{showContextJson ? 'Hide' : 'Inspect'} Grounded JSON Context</span>
            </button>

            {showContextJson ? (
              <pre className="mt-2 max-h-44 overflow-auto rounded-lg border border-border bg-surface p-2.5 font-mono text-[11px] text-text-2">
                {JSON.stringify(
                  {
                    screenId: ctx.screenId,
                    activeFilters: ctx.activeFilters,
                    kpis: ctx.kpis,
                    metricsSummary: ctx.metricsSummary,
                    ...(ctx.simulator ? { simulator: ctx.simulator } : {}),
                  },
                  null,
                  2,
                )}
              </pre>
            ) : null}
          </div>
        </div>

        {/* One-Click Board Prompts */}
        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-text-3">
            Board Action Prompts
          </p>
          <div className="flex flex-wrap gap-2">
            {quickPrompts.map((promptText) => (
              <button
                key={promptText}
                type="button"
                onClick={() => {
                  submitPrompt(promptText);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-start text-xs font-medium text-text transition-colors hover:border-brand-border hover:bg-brand-subtle/40 hover:text-brand-text"
              >
                <FileText className="h-3.5 w-3.5 shrink-0 text-brand" aria-hidden="true" />
                <span>{promptText}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Initial Empty Guidance or Conversation Thread */}
        {turns.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-surface-2/40 p-5 text-center space-y-2">
            <Sparkles className="mx-auto h-6 w-6 text-brand" aria-hidden="true" />
            <p className="text-sm font-semibold text-text">
              Ready to brief the Board on {ctx.screenTitle}
            </p>
            <p className="text-xs leading-relaxed text-text-2">
              Click <strong className="text-text">Generate 30-60-90 Day Board Memo</strong> or ask a capital allocation question above. Every output cites exact metrics from your currently filtered view.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {turns.map((turn) => (
              <article
                key={turn.id}
                className="space-y-3 rounded-xl border border-border bg-surface p-4 shadow-xs"
              >
                <div className="flex items-start justify-between gap-2 border-b border-border-subtle pb-2.5">
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-wider text-text-3">
                      Board Query
                    </p>
                    <p className="text-xs font-semibold text-text">{turn.prompt}</p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    leftIcon={
                      copiedId === turn.id ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )
                    }
                    onClick={() => {
                      const md = formatBriefAsMarkdown(turn.prompt, turn.response);
                      if ('clipboard' in navigator) {
                        void navigator.clipboard.writeText(md);
                      }
                      setCopiedId(turn.id);
                      setTimeout(() => {
                        setCopiedId((curr) => (curr === turn.id ? null : curr));
                      }, 1800);
                    }}
                  >
                    {copiedId === turn.id ? 'Copied' : 'Copy'}
                  </Button>
                </div>

                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      tone={turn.response.mode === 'out-of-scope' ? 'warning' : 'brand'}
                      size="sm"
                    >
                      {turn.response.mode === 'memo'
                        ? '30-60-90 Memo'
                        : turn.response.mode === 'allocation'
                          ? 'Capital Plan'
                          : turn.response.mode === 'out-of-scope'
                            ? 'Guardrail'
                            : 'Cited Brief'}
                    </Badge>
                    <h3 className="text-sm font-bold text-text">{turn.response.title}</h3>
                  </div>

                  <p className="text-xs leading-relaxed text-text-2">{turn.response.summary}</p>
                </div>

                <div className="space-y-2.5">
                  {turn.response.sections.map((section) => (
                    <div
                      key={section.heading}
                      className="rounded-lg border border-border-subtle bg-surface-2/50 p-2.5 space-y-1.5"
                    >
                      <h4 className="text-xs font-semibold text-text">{section.heading}</h4>
                      <ul className="space-y-1 text-xs text-text-2 list-disc ps-4">
                        {section.bullets.map((bullet, idx) => (
                          <li key={idx} className="leading-relaxed">
                            {bullet}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                {/* Citations Footer */}
                <div className="space-y-1.5 border-t border-border-subtle pt-2.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-text-3">
                    Verified Data Citations
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {turn.response.citations.map((cit) => (
                      <span
                        key={cit.id}
                        title={`${cit.source}: ${cit.metric} = ${cit.value}`}
                        className="inline-flex items-center gap-1 rounded-md border border-border bg-surface-2 px-2 py-0.5 text-[11px] text-text-2"
                      >
                        <span className="font-mono font-semibold text-brand-text">[{cit.id}]</span>
                        <span className="font-medium text-text">{cit.metric}:</span>
                        <span className="font-mono">{cit.value}</span>
                      </span>
                    ))}
                  </div>
                  <p className="text-[11px] text-text-3">{turn.response.groundingNote}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </Drawer>
  );
}
