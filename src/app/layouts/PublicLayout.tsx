import type { ReactNode } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { Button } from '@/components/ui/Button';

export function PublicLayout({ children }: { children?: ReactNode | undefined }) {
  return (
    <div className="flex min-h-dvh flex-col bg-bg text-text">
      <header className="surface-glass sticky top-0 z-20 border-b border-border">
        <div className="mx-auto flex h-16 max-w-content items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-brand text-xs font-semibold text-brand-foreground">
              G
            </span>
            <span className="text-sm font-semibold tracking-tight text-text">Genial</span>
          </Link>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link to="/pricing">Pricing</Link>
            </Button>
            <Button asChild variant="secondary" size="sm">
              <Link to="/login">Sign in</Link>
            </Button>
            <Button asChild variant="primary" size="sm">
              <Link to="/dashboard">Open app</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">{children ?? <Outlet />}</main>

      <footer className="border-t border-border bg-surface py-8">
        <div className="mx-auto flex max-w-content flex-wrap items-center justify-between gap-4 px-4 text-xs text-text-3 sm:px-6 lg:px-8">
          <span>Genial Workspace Platform</span>
          <span>WCAG AA · Strict CSP · Zero token storage</span>
        </div>
      </footer>
    </div>
  );
}
