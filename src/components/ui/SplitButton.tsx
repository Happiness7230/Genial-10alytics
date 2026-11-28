import * as Popover from '@radix-ui/react-popover';
import { ChevronDown } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Button, type ButtonSize, type ButtonVariant } from '@/components/ui/Button';
import { ButtonGroup } from '@/components/ui/ButtonGroup';
import { IconButton } from '@/components/ui/IconButton';
import { cn } from '@/lib/cn';

export interface SplitButtonAction {
  id: string;
  label: string;
  description?: string;
  icon?: ReactNode;
  disabled?: boolean;
  danger?: boolean;
  onSelect: () => void;
}

export interface SplitButtonProps {
  label: string;
  onPrimaryClick: () => void;
  actions: readonly SplitButtonAction[];
  variant?: Exclude<ButtonVariant, 'link'>;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  leftIcon?: ReactNode;
  menuAriaLabel?: string;
  className?: string;
}

export function SplitButton({
  label,
  onPrimaryClick,
  actions,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  leftIcon,
  menuAriaLabel = 'More actions',
  className,
}: SplitButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <ButtonGroup className={className}>
      <Button
        variant={variant}
        size={size}
        loading={loading}
        disabled={disabled}
        leftIcon={leftIcon}
        onClick={onPrimaryClick}
      >
        {label}
      </Button>

      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger asChild>
          <IconButton
            aria-label={menuAriaLabel}
            aria-haspopup="menu"
            aria-expanded={open}
            variant={variant}
            size={size}
            disabled={disabled || loading}
          >
            <ChevronDown
              className={cn(
                'h-4 w-4 transition-transform duration-fast ease-out',
                open && 'rotate-180',
              )}
              strokeWidth={1.5}
            />
          </IconButton>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            align="end"
            sideOffset={6}
            role="menu"
            className={cn(
              'z-50 min-w-[200px] rounded-lg border border-border bg-surface p-1 shadow-e4',
              'data-[state=open]:animate-in',
            )}
          >
            {actions.map((action) => (
              <button
                key={action.id}
                type="button"
                role="menuitem"
                disabled={action.disabled}
                onClick={() => {
                  action.onSelect();
                  setOpen(false);
                }}
                className={cn(
                  'flex w-full items-start gap-2 rounded-sm px-2.5 py-2 text-start text-sm transition-colors duration-instant',
                  'hover:bg-overlay-hover focus-visible:bg-overlay-hover focus-visible:outline-none',
                  'disabled:pointer-events-none disabled:opacity-45',
                  action.danger ? 'text-danger-text' : 'text-text',
                )}
              >
                {action.icon ? (
                  <span aria-hidden="true" className="mt-0.5 inline-flex h-4 w-4 shrink-0">
                    {action.icon}
                  </span>
                ) : null}
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{action.label}</span>
                  {action.description ? (
                    <span className="block text-xs text-text-3">{action.description}</span>
                  ) : null}
                </span>
              </button>
            ))}
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </ButtonGroup>
  );
}
