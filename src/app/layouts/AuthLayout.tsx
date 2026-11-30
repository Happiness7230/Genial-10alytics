import type { ReactNode } from 'react';
import { Outlet } from 'react-router-dom';
import { Card } from '@/components/ui/Card';

export interface AuthLayoutProps {
  title?: string | undefined;
  subtitle?: string | undefined;
  children?: ReactNode | undefined;
}

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="grid min-h-dvh bg-bg text-text lg:grid-cols-2">
      {/* Split-screen editorial brand panel (desktop lg+) */}
      <aside className="surface-noise relative hidden flex-col justify-between border-e border-border bg-surface p-10 lg:flex">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-brand text-sm font-semibold text-brand-foreground">
            C
          </span>
          <span className="text-base font-semibold tracking-tight text-text">Capacity Compass</span>
        </div>

        <div className="max-w-md space-y-4">
          <p className="text-3xl font-semibold tracking-tight text-text">
            Three evidence-backed board decisions from 5,936 rows of health capacity data.
          </p>
          <p className="text-sm text-text-2">
            Acute shock tracking, workforce vacancy-burnout diagnostics, and Z-scored waste-risk
            efficiency levers for regional health authorities.
          </p>
        </div>

        <p className="text-xs text-text-3">© {new Date().getFullYear()} Capacity Compass</p>
      </aside>

      {/* Form canvas */}
      <main className="flex flex-col items-center justify-center px-4 py-10 sm:px-6">
        <div className="w-full max-w-[420px] space-y-6">
          <div className="flex items-center gap-2 lg:hidden">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-brand text-xs font-semibold text-brand-foreground">
              C
            </span>
            <span className="text-sm font-semibold text-text">Capacity Compass</span>
          </div>

          <Card padding="lg" className="shadow-e2">
            {title ? (
              <div className="mb-5 space-y-1">
                <h1 className="text-xl font-semibold tracking-tight text-text">{title}</h1>
                {subtitle ? <p className="text-sm text-text-2">{subtitle}</p> : null}
              </div>
            ) : null}
            {children ?? <Outlet />}
          </Card>
        </div>
      </main>
    </div>
  );
}
