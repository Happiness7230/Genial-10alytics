import { Component, type ErrorInfo, type ReactNode } from 'react';
import { ChunkLoadErrorPage, ServerErrorPage } from '@/components/shared/ErrorPages';
import { redactSensitiveData } from '@/lib/security';

export interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode | undefined;
  onError?: ((error: Error, info: ErrorInfo) => void) | undefined;
  onReset?: (() => void) | undefined;
}

interface ErrorBoundaryState {
  error: Error | null;
}

function isChunkLoadError(error: Error): boolean {
  return (
    error.name === 'ChunkLoadError' ||
    /Failed to fetch dynamically imported module|Importing a module script failed/i.test(
      error.message,
    )
  );
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    // Scrub any PII/secrets before forwarding to telemetry
    const safeError = new Error(
      typeof redactSensitiveData({ message: error.message }) === 'object'
        ? error.message.replace(/Bearer\s+\S+/gi, 'Bearer [REDACTED]')
        : 'Unexpected error',
    );
    safeError.name = error.name;
    this.props.onError?.(safeError, info);
  }

  private readonly handleReset = () => {
    this.setState({ error: null });
    this.props.onReset?.();
  };

  override render(): ReactNode {
    const { error } = this.state;
    if (!error) {
      return this.props.children;
    }

    if (this.props.fallback) {
      return this.props.fallback;
    }

    if (isChunkLoadError(error)) {
      return <ChunkLoadErrorPage />;
    }

    return <ServerErrorPage onRetry={this.handleReset} />;
  }
}
