import type { ReactNode } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { PageHeader } from '@/components/shared/PageHeader';
import { cn } from '@/lib/cn';

export interface SettingsNavItem {
  id: string;
  label: string;
  to: string;
  icon?: ReactNode | undefined;
}

export interface SettingsLayoutProps {
  items: readonly SettingsNavItem[];
  title?: string | undefined;
  description?: string | undefined;
  children?: ReactNode | undefined;
}

export function SettingsLayout({
  items,
  title = 'Settings',
  description = 'Manage workspace identity, security controls, billing, and team access.',
  children,
}: SettingsLayoutProps) {
  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description} />

      <div className="flex flex-col gap-6 md:flex-row">
        {/* Horizontal scrollable tabs on mobile, vertical rail on md+ */}
        <nav
          aria-label="Settings sections"
          className="flex gap-1 overflow-x-auto border-b border-border pb-2 md:w-52 md:shrink-0 md:flex-col md:border-b-0 md:pb-0"
        >
          {items.map((item) => (
            <NavLink
              key={item.id}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'flex h-9 shrink-0 items-center gap-2 rounded-md px-3 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-surface-3 text-text'
                    : 'text-text-2 hover:bg-overlay-hover hover:text-text',
                )
              }
            >
              {item.icon ? (
                <span aria-hidden="true" className="text-text-3">
                  {item.icon}
                </span>
              ) : null}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="min-w-0 flex-1">{children ?? <Outlet />}</div>
      </div>
    </div>
  );
}
