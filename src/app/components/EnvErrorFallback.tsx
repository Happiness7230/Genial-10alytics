import { AlertTriangle } from 'lucide-react';
import type { EnvValidationFailure } from '@/lib/env';

export function EnvErrorFallback({ failure }: { failure: EnvValidationFailure }) {
  return (
    <main
      role="alert"
      className="flex min-h-dvh items-center justify-center bg-bg px-4 py-12 text-text"
    >
      <section className="w-full max-w-reading rounded-xl border border-danger-border bg-surface p-6 shadow-e2">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-danger-subtle text-danger-text"
          >
            <AlertTriangle className="h-4 w-4" strokeWidth={1.5} />
          </span>
          <div className="min-w-0 flex-1 space-y-2">
            <h1 className="text-xl font-semibold tracking-tight text-text">
              Configuration check failed
            </h1>
            <p className="prose-measure text-base text-text-2">
              Genial could not start because one or more required public environment variables are
              missing or invalid. Update your environment configuration and reload.
            </p>
          </div>
        </div>

        <ul className="mt-5 space-y-2 rounded-lg border border-border bg-surface-2 p-4">
          {failure.issues.map((issue) => (
            <li
              key={`${issue.path}-${issue.message}`}
              className="flex flex-col gap-0.5 text-sm sm:flex-row sm:items-baseline sm:gap-2"
            >
              <code className="font-mono text-xs font-medium text-danger-text">{issue.path}</code>
              <span className="text-text-2">{issue.message}</span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
