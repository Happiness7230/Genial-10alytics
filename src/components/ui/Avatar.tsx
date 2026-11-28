import * as RadixAvatar from '@radix-ui/react-avatar';
import * as Popover from '@radix-ui/react-popover';
import { User } from 'lucide-react';
import { cn } from '@/lib/cn';

export type AvatarSize = '2xs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type PresenceStatus = 'online' | 'busy' | 'away' | 'offline';

const SIZE_CLASSES: Record<AvatarSize, string> = {
  '2xs': 'h-5 w-5 text-[10px]',
  xs: 'h-6 w-6 text-caption',
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-lg',
  xl: 'h-20 w-20 text-2xl',
};

const PRESENCE_DOT_SIZES: Record<AvatarSize, string> = {
  '2xs': 'h-1.5 w-1.5',
  xs: 'h-2 w-2',
  sm: 'h-2.5 w-2.5',
  md: 'h-2.5 w-2.5',
  lg: 'h-3 w-3',
  xl: 'h-4 w-4',
};

const PRESENCE_COLORS: Record<PresenceStatus, string> = {
  online: 'bg-success-solid',
  busy: 'bg-danger-solid',
  away: 'bg-warning-solid',
  offline: 'bg-text-disabled',
};

const INITIALS_PALETTE = [
  'bg-brand-subtle text-brand-text',
  'bg-info-subtle text-info-text',
  'bg-success-subtle text-success-text',
  'bg-warning-subtle text-warning-text',
  'bg-danger-subtle text-danger-text',
] as const;

function hashName(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '';
  if (parts.length === 1) return (parts[0] ?? '').slice(0, 2).toUpperCase();
  return `${parts[0]?.[0] ?? ''}${parts[parts.length - 1]?.[0] ?? ''}`.toUpperCase();
}

export interface AvatarProps {
  src?: string | undefined;
  alt?: string | undefined;
  name?: string | undefined;
  size?: AvatarSize | undefined;
  presence?: PresenceStatus | undefined;
  className?: string | undefined;
}

export function Avatar({
  src,
  alt,
  name,
  size = 'md',
  presence,
  className,
}: AvatarProps) {
  const initials = name ? getInitials(name) : '';
  const colorClass = INITIALS_PALETTE[hashName(name ?? 'genial') % INITIALS_PALETTE.length];

  return (
    <span className={cn('relative inline-flex shrink-0', className)}>
      <RadixAvatar.Root
        className={cn(
          'relative inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-full border border-border-subtle font-medium',
          SIZE_CLASSES[size],
          colorClass,
        )}
      >
        {src ? (
          <>
            <RadixAvatar.Image
              src={src}
              alt={alt ?? name ?? 'Avatar'}
              className="h-full w-full object-cover"
            />
            <RadixAvatar.Fallback
              delayMs={200}
              className="flex h-full w-full items-center justify-center"
            >
              {initials ? (
                <span>{initials}</span>
              ) : (
                <User className="h-[55%] w-[55%]" strokeWidth={1.5} aria-hidden="true" />
              )}
            </RadixAvatar.Fallback>
          </>
        ) : (
          <span className="flex h-full w-full items-center justify-center">
            {initials ? (
              <span>{initials}</span>
            ) : (
              <User className="h-[55%] w-[55%]" strokeWidth={1.5} aria-hidden="true" />
            )}
          </span>
        )}
      </RadixAvatar.Root>

      {presence ? (
        <span
          aria-label={`Status: ${presence}`}
          className={cn(
            'absolute bottom-0 end-0 rounded-full ring-2 ring-surface',
            PRESENCE_DOT_SIZES[size],
            PRESENCE_COLORS[presence],
          )}
        />
      ) : null}
    </span>
  );
}

export interface AvatarGroupItem {
  id: string;
  name: string;
  src?: string | undefined;
  presence?: PresenceStatus | undefined;
}

export interface AvatarGroupProps {
  items: readonly AvatarGroupItem[];
  max?: number | undefined;
  size?: AvatarSize | undefined;
  className?: string | undefined;
}

export function AvatarGroup({
  items,
  max = 4,
  size = 'sm',
  className,
}: AvatarGroupProps) {
  const visible = items.slice(0, max);
  const hidden = items.slice(max);

  return (
    <div className={cn('inline-flex items-center -space-x-2 rtl:space-x-reverse', className)}>
      {visible.map((item) => (
        <Avatar
          key={item.id}
          name={item.name}
          src={item.src}
          presence={item.presence}
          size={size}
          className="rounded-full ring-2 ring-surface"
        />
      ))}

      {hidden.length > 0 ? (
        <Popover.Root>
          <Popover.Trigger asChild>
            <button
              type="button"
              aria-label={`Show ${hidden.length} more members`}
              className={cn(
                'relative inline-flex shrink-0 items-center justify-center rounded-full border border-border bg-surface-2 font-mono font-medium tabular-nums text-text-2 ring-2 ring-surface transition-colors hover:bg-surface-3 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]',
                SIZE_CLASSES[size],
              )}
            >
              +{hidden.length}
            </button>
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Content
              sideOffset={6}
              className="z-50 w-56 rounded-lg border border-border bg-surface p-2 shadow-e4"
            >
              <p className="mb-1.5 px-1 text-caption font-medium uppercase tracking-wider text-text-3">
                {hidden.length} more
              </p>
              <ul className="max-h-48 space-y-1 overflow-y-auto">
                {hidden.map((member) => (
                  <li key={member.id} className="flex items-center gap-2 rounded-sm px-1 py-1 text-xs text-text">
                    <Avatar name={member.name} src={member.src} size="2xs" />
                    <span className="truncate">{member.name}</span>
                  </li>
                ))}
              </ul>
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>
      ) : null}
    </div>
  );
}
