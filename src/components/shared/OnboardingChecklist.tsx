import { ArrowRight, CheckCircle2, Circle, Rocket } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Progress } from '@/components/ui/Progress';
import { useI18n } from '@/hooks/useI18n';
import { cn } from '@/lib/cn';

export interface OnboardingTask {
  id: string;
  title: string;
  description: string;
  to: string;
  completed: boolean;
}

const DEFAULT_TASKS: OnboardingTask[] = [
  {
    id: 'team',
    title: 'Invite your core team',
    description: 'Assign least-privilege roles across engineering and operations.',
    to: '/team',
    completed: true,
  },
  {
    id: 'api-key',
    title: 'Issue a scoped API key',
    description: 'Create an expiring token with read/write scopes for CI.',
    to: '/api-keys',
    completed: false,
  },
  {
    id: 'billing',
    title: 'Review plan & spend limits',
    description: 'Configure invoice alerts and verify workspace seat quota.',
    to: '/billing',
    completed: false,
  },
  {
    id: 'rtl',
    title: 'Verify appearance & RTL locale',
    description: 'Preview dark mode, compact density, and Arabic RTL mirroring.',
    to: '/settings/appearance',
    completed: false,
  },
];

export function OnboardingChecklist({ className }: { className?: string | undefined }) {
  const navigate = useNavigate();
  const { t } = useI18n();
  const [tasks, setTasks] = useState<OnboardingTask[]>(DEFAULT_TASKS);
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  const doneCount = tasks.filter((item) => item.completed).length;
  const pct = Math.round((doneCount / tasks.length) * 100);

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((item) => (item.id === id ? { ...item, completed: !item.completed } : item)),
    );
  };

  return (
    <Card className={cn('space-y-4', className)}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-subtle text-brand-text">
            <Rocket className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-text">{t('onboarding.title')}</h2>
              <Badge tone="brand" size="sm" className="tabular-nums">
                {doneCount}/{tasks.length}
              </Badge>
            </div>
            <p className="mt-0.5 text-xs text-text-3">{t('onboarding.subtitle')}</p>
          </div>
        </div>

        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => {
            setDismissed(true);
          }}
        >
          Dismiss
        </Button>
      </div>

      <Progress value={pct} showValue size="sm" />

      <ul className="divide-y divide-border-subtle rounded-lg border border-border-subtle">
        {tasks.map((task) => (
          <li key={task.id} className="flex items-center justify-between gap-3 px-3.5 py-2.5">
            <div className="flex min-w-0 items-start gap-2.5">
              <button
                type="button"
                aria-label={`Mark "${task.title}" ${task.completed ? 'incomplete' : 'complete'}`}
                aria-pressed={task.completed}
                onClick={() => {
                  toggleTask(task.id);
                }}
                className="mt-0.5 text-brand-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]"
              >
                {task.completed ? (
                  <CheckCircle2 className="h-4 w-4 text-success-text" aria-hidden="true" />
                ) : (
                  <Circle className="h-4 w-4 text-text-3" aria-hidden="true" />
                )}
              </button>
              <div className="min-w-0">
                <div
                  className={cn(
                    'text-xs font-medium',
                    task.completed ? 'text-text-3 line-through' : 'text-text',
                  )}
                >
                  {task.title}
                </div>
                <p className="truncate text-caption text-text-3">{task.description}</p>
              </div>
            </div>

            <Button
              type="button"
              size="sm"
              variant="ghost"
              rightIcon={<ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />}
              onClick={() => {
                void navigate(task.to);
              }}
            >
              Open
            </Button>
          </li>
        ))}
      </ul>
    </Card>
  );
}
