import * as Popover from '@radix-ui/react-popover';
import { MoreHorizontal } from 'lucide-react';
import type { ReactNode } from 'react';
import { Breadcrumbs, type BreadcrumbItem } from '@/components/ui/Breadcrumbs';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { cn } from '@/lib/cn';

export interface PageHeaderAction {
  id: string;
  label: string;
  icon?: ReactNode | undefined;
  onClick: () => void;
  variant?: 'secondary' | 'outline' | 'ghost' | undefined;
}

export interface PageHeaderProps {
  title: string;
  description?: string | undefined;
  breadcrumbs?: readonly BreadcrumbItem[] | undefined;
  primaryAction?:
    | {
        label: string;
        icon?: ReactNode | undefined;
        onClick: () => void;
      }
    | undefined;
  secondaryActions?: readonly PageHeaderAction[] | undefined;
  tabs?: ReactNode | undefined;
  className?: string | undefined;
}

export function PageHeader({
  title,
  description,
  breadcrumbs,
  primaryAction,
  secondaryActions = [],
  tabs,
  className,
}: PageHeaderProps) {
  return (
    <header className={cn('space-y-4 border-b border-border pb-5', className)}>
      {breadcrumbs && breadcrumbs.length > 0 ? <Breadcrumbs items={breadcrumbs} /> : null}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="min-w-0 space-y-1">
          <h1
            tabIndex={-1}
            data-page-heading="true"
            className="text-2xl font-semibold tracking-tight text-text focus:outline-none sm:text-3xl"
          >
            {title}
          </h1>
          {description ? (
            <p className="prose-measure text-sm text-text-2">{description}</p>
          ) : null}
        </div>

        {primaryAction || secondaryActions.length > 0 ? (
          <div className="flex shrink-0 items-center gap-2">
            {/* Desktop secondary actions */}
            <div className="hidden items-center gap-2 sm:flex">
              {secondaryActions.map((act) => (
                <Button
                  key={act.id}
                  variant={act.variant ?? 'secondary'}
                  size="md"
                  leftIcon={act.icon}
                  onClick={act.onClick}
                >
                  {act.label}
                </Button>
              ))}
            </div>

            {/* Mobile secondary overflow menu */}
            {secondaryActions.length > 0 ? (
              <div className="sm:hidden">
                <Popover.Root>
                  <Popover.Trigger asChild>
                    <IconButton aria-label="More page actions" variant="secondary" size="md">
                      <MoreHorizontal className="h-4 w-4" />
                    </IconButton>
                  </Popover.Trigger>
                  <Popover.Portal>
                    <Popover.Content
                      align="end"
                      sideOffset={6}
                      className="z-50 w-48 rounded-lg border border-border bg-surface p-1 shadow-e4"
                    >
                      {secondaryActions.map((act) => (
                        <Popover.Close key={act.id} asChild>
                          <button
                            type="button"
                            onClick={act.onClick}
                            className="flex w-full items-center gap-2 rounded-sm px-2.5 py-2 text-start text-sm text-text hover:bg-overlay-hover"
                          >
                            {act.icon ? <span aria-hidden="true">{act.icon}</span> : null}
                            <span>{act.label}</span>
                          </button>
                        </Popover.Close>
                      ))}
                    </Popover.Content>
                  </Popover.Portal>
                </Popover.Root>
              </div>
            ) : null}

            {primaryAction ? (
              <Button
                variant="primary"
                size="md"
                leftIcon={primaryAction.icon}
                onClick={primaryAction.onClick}
              >
                {primaryAction.label}
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>

      {tabs ? <div>{tabs}</div> : null}
    </header>
  );
}
