import { Toaster as SonnerToaster } from 'sonner';
import { useIsMobile } from '@/hooks/useMediaQuery';
import { useTheme } from '@/hooks/useTheme';

export function Toaster() {
  const { resolvedTheme } = useTheme();
  const isMobile = useIsMobile();

  return (
    <SonnerToaster
      theme={resolvedTheme}
      position={isMobile ? 'top-center' : 'bottom-right'}
      visibleToasts={3}
      closeButton
      expand={false}
      toastOptions={{
        style: {
          width: isMobile ? 'calc(100vw - 24px)' : '360px',
          borderRadius: 'var(--radius-xl)',
          backgroundColor: 'var(--surface)',
          color: 'var(--text)',
          border: '1px solid var(--border)',
          boxShadow: 'var(--shadow-e4)',
        },
        classNames: {
          toast: 'font-sans text-sm',
          title: 'font-medium text-text',
          description: 'text-xs text-text-2',
          actionButton:
            'rounded-md bg-brand px-2.5 py-1 text-xs font-medium text-brand-foreground hover:bg-brand-600',
          cancelButton:
            'rounded-md border border-border bg-surface-2 px-2.5 py-1 text-xs font-medium text-text',
          closeButton:
            'border border-border bg-surface text-text-3 hover:bg-surface-2 hover:text-text',
        },
      }}
    />
  );
}
