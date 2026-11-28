import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/cn';

export interface MobileTabItem {
  id: string;
  label: string;
  to: string;
  icon: ReactNode;
  badge?: string | number | undefined;
}

export function MobileBottomTabBar({
  items,
  className,
}: {
  items: readonly MobileTabItem[];
  className?: string | undefined;
}) {
  const capped = items.slice(0, 5);

  return (
    <nav
      aria-label="Mobile primary navigation"
      className={cn(
        'surface-glass fixed inset-x-0 bottom-0 z-30 border-t border-border pb-[env(safe-area-inset-bottom)] lg:hidden',
        className,
      )}
    >
      <ul className="grid h-14 grid-cols-5 items-center px-1">
        {capped.map((item) => (
          <li key={item.id} className="flex justify-center">
            <NavLink
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'relative flex flex-col items-center justify-center gap-0.5 rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors',
                  isActive ? 'text-brand-text' : 'text-text-3 hover:text-text',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={cn(
                      'inline-flex h-6 w-10 items-center justify-center rounded-full transition-colors',
                      isActive && 'bg-brand-subtle',
                    )}
                  >
                    {item.icon}
                  </span>
                  <span className="truncate">{item.label}</span>
                  {item.badge !== undefined ? (
                    <Badge
                      tone="brand"
                      variant="solid"
                      className="absolute end-1 top-0.5 h-4 min-w-[16px] px-1 text-[9px]"
                    >
                      {item.badge}
                    </Badge>
                  ) : null}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
