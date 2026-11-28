import { useEffect, useState } from 'react';
import { cn } from '@/lib/cn';

export interface TocHeading {
  id: string;
  label: string;
  level?: 2 | 3 | undefined;
}

export interface TableOfContentsProps {
  headings: readonly TocHeading[];
  title?: string | undefined;
  className?: string | undefined;
}

export function TableOfContents({
  headings,
  title = 'On this page',
  className,
}: TableOfContentsProps) {
  const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? '');

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined' || headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
            break;
          }
        }
      },
      { rootMargin: '-20% 0px -70% 0px' },
    );

    for (const item of headings) {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    }

    return () => {
      observer.disconnect();
    };
  }, [headings]);

  return (
    <nav aria-label={title} className={cn('space-y-2', className)}>
      <p className="text-caption font-semibold uppercase tracking-wider text-text-3">{title}</p>
      <ul className="space-y-1 border-s border-border">
        {headings.map((item) => {
          const active = item.id === activeId;
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                onClick={() => {
                  setActiveId(item.id);
                }}
                className={cn(
                  '-ms-px block border-s-2 py-1 text-xs transition-colors',
                  item.level === 3 ? 'ps-5' : 'ps-3',
                  active
                    ? 'border-brand font-medium text-brand-text'
                    : 'border-transparent text-text-3 hover:text-text',
                )}
              >
                {item.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
