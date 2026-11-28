import * as RadixAccordion from '@radix-ui/react-accordion';
import { ChevronDown } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface AccordionItem {
  value: string;
  title: ReactNode;
  subtitle?: ReactNode | undefined;
  content: ReactNode;
  disabled?: boolean | undefined;
}

export interface AccordionProps {
  items: readonly AccordionItem[];
  type?: 'single' | 'multiple' | undefined;
  collapsible?: boolean | undefined;
  defaultValue?: string | string[] | undefined;
  className?: string | undefined;
}

export function Accordion({
  items,
  type = 'single',
  collapsible = true,
  defaultValue,
  className,
}: AccordionProps) {
  const listContent = items.map((item) => (
    <RadixAccordion.Item
      key={item.value}
      value={item.value}
      disabled={item.disabled}
      className="border-b border-border last:border-b-0"
    >
      <RadixAccordion.Header className="flex">
        <RadixAccordion.Trigger
          className={cn(
            'group flex flex-1 items-center justify-between gap-3 py-3.5 text-start text-sm font-medium text-text transition-colors hover:text-brand-text',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]',
            'disabled:cursor-not-allowed disabled:opacity-50',
          )}
        >
          <span className="min-w-0 flex-1">
            <span className="block">{item.title}</span>
            {item.subtitle ? (
              <span className="mt-0.5 block text-xs font-normal text-text-3">{item.subtitle}</span>
            ) : null}
          </span>
          <ChevronDown
            className="h-4 w-4 shrink-0 text-text-3 transition-transform duration-base ease-out group-data-[state=open]:rotate-180"
            strokeWidth={1.5}
            aria-hidden="true"
          />
        </RadixAccordion.Trigger>
      </RadixAccordion.Header>

      <RadixAccordion.Content
        forceMount
        className="grid transition-[grid-template-rows,opacity] duration-base ease-out data-[state=closed]:grid-rows-[0fr] data-[state=closed]:opacity-0 data-[state=open]:grid-rows-[1fr] data-[state=open]:opacity-100"
      >
        <div className="overflow-hidden">
          <div className="pb-4 text-sm text-text-2">{item.content}</div>
        </div>
      </RadixAccordion.Content>
    </RadixAccordion.Item>
  ));

  if (type === 'multiple') {
    return (
      <RadixAccordion.Root
        type="multiple"
        defaultValue={Array.isArray(defaultValue) ? defaultValue : defaultValue ? [defaultValue] : []}
        className={cn('rounded-xl border border-border bg-surface px-4', className)}
      >
        {listContent}
      </RadixAccordion.Root>
    );
  }

  return (
    <RadixAccordion.Root
      type="single"
      collapsible={collapsible}
      defaultValue={typeof defaultValue === 'string' ? defaultValue : defaultValue?.[0]}
      className={cn('rounded-xl border border-border bg-surface px-4', className)}
    >
      {listContent}
    </RadixAccordion.Root>
  );
}
