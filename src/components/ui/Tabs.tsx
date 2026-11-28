import * as RadixTabs from '@radix-ui/react-tabs';
import { m } from 'motion/react';
import { useEffect, useId, useState, type ReactNode } from 'react';
import { Select } from '@/components/ui/Select';
import { useControllableState } from '@/hooks/useControllableState';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/lib/cn';
import { SPRING } from '@/lib/motion';

export interface TabItem {
  value: string;
  label: string;
  icon?: ReactNode | undefined;
  badge?: ReactNode | undefined;
  disabled?: boolean | undefined;
  content: ReactNode;
}

export interface TabsProps {
  items: readonly TabItem[];
  value?: string | undefined;
  defaultValue?: string | undefined;
  onValueChange?: ((value: string) => void) | undefined;
  urlParam?: string | undefined;
  lazy?: boolean | undefined;
  collapseBelowSm?: boolean | undefined;
  ariaLabel?: string | undefined;
  className?: string | undefined;
}

export function Tabs({
  items,
  value,
  defaultValue,
  onValueChange,
  urlParam,
  lazy = true,
  collapseBelowSm = true,
  ariaLabel = 'Sections',
  className,
}: TabsProps) {
  const layoutId = useId();
  const isNarrow = useMediaQuery('(max-width: 479px)');

  const initialDefault = (() => {
    if (urlParam && typeof window !== 'undefined') {
      const fromUrl = new URLSearchParams(window.location.search).get(urlParam);
      if (fromUrl && items.some((item) => item.value === fromUrl && !item.disabled)) {
        return fromUrl;
      }
    }
    return defaultValue ?? items[0]?.value ?? '';
  })();

  const [activeTab, setActiveTab] = useControllableState({
    value,
    defaultValue: initialDefault,
    onChange: (next) => {
      if (urlParam && typeof window !== 'undefined') {
        const url = new URL(window.location.href);
        url.searchParams.set(urlParam, next);
        window.history.replaceState(null, '', url.toString());
      }
      onValueChange?.(next);
    },
  });

  const [mountedTabs, setMountedTabs] = useState<Set<string>>(() => new Set([activeTab]));

  useEffect(() => {
    if (activeTab) {
      setMountedTabs((prev) => (prev.has(activeTab) ? prev : new Set([...prev, activeTab])));
    }
  }, [activeTab]);

  const activeItem = items.find((item) => item.value === activeTab);

  if (collapseBelowSm && isNarrow) {
    return (
      <div className={cn('space-y-4', className)}>
        <Select
          aria-label={ariaLabel}
          value={activeTab}
          onValueChange={setActiveTab}
          options={items.map((item) => ({
            value: item.value,
            label: item.label,
            ...(item.disabled !== undefined ? { disabled: item.disabled } : {}),
            ...(item.icon !== undefined ? { icon: item.icon } : {}),
          }))}
        />
        <div>{activeItem?.content}</div>
      </div>
    );
  }

  return (
    <RadixTabs.Root
      value={activeTab}
      onValueChange={setActiveTab}
      className={cn('space-y-4', className)}
    >
      <div className="relative">
        <RadixTabs.List
          aria-label={ariaLabel}
          className="flex h-10 items-center gap-1 overflow-x-auto border-b border-border"
        >
          {items.map((item) => {
            const isActive = item.value === activeTab;
            return (
              <RadixTabs.Trigger
                key={item.value}
                value={item.value}
                disabled={item.disabled}
                className={cn(
                  'relative inline-flex h-10 shrink-0 items-center gap-1.5 px-3 text-sm font-medium whitespace-nowrap transition-colors duration-fast',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[color:var(--focus-ring)]',
                  'disabled:pointer-events-none disabled:opacity-45',
                  isActive ? 'text-text' : 'text-text-2 hover:text-text',
                )}
              >
                {item.icon ? (
                  <span aria-hidden="true" className="inline-flex h-4 w-4 shrink-0 items-center">
                    {item.icon}
                  </span>
                ) : null}
                <span>{item.label}</span>
                {item.badge ? <span className="ms-1">{item.badge}</span> : null}
                {isActive ? (
                  <m.span
                    layoutId={`tabs-underline-${layoutId}`}
                    transition={SPRING.layout}
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-brand"
                  />
                ) : null}
              </RadixTabs.Trigger>
            );
          })}
        </RadixTabs.List>
      </div>

      {items.map((item) => (
        <RadixTabs.Content
          key={item.value}
          value={item.value}
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]"
        >
          {!lazy || mountedTabs.has(item.value) ? item.content : null}
        </RadixTabs.Content>
      ))}
    </RadixTabs.Root>
  );
}
