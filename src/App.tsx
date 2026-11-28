import { RouterProvider } from 'react-router-dom';
import { AuthProvider } from '@/app/providers/AuthProvider';
import { I18nProvider } from '@/app/providers/I18nProvider';
import { QueryProvider } from '@/app/providers/QueryProvider';
import { router } from '@/app/router';
import { ErrorBoundary } from '@/components/shared/ErrorBoundary';
import { ConfirmProvider, CookieConsent, Toaster, TooltipProvider } from '@/components/ui';

export function App() {
  return (
    <ErrorBoundary>
      <QueryProvider>
        <AuthProvider>
          <I18nProvider>
            <TooltipProvider>
              <ConfirmProvider>
                <RouterProvider router={router} />
                <CookieConsent />
                <Toaster />
              </ConfirmProvider>
            </TooltipProvider>
          </I18nProvider>
        </AuthProvider>
      </QueryProvider>
    </ErrorBoundary>
  );
}
