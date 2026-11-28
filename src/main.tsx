import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import '@/styles/tokens.css';
import '@/styles/globals.css';
import '@/styles/print.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '@/App';
import { EnvErrorFallback } from '@/app/components/EnvErrorFallback';
import { MotionProvider } from '@/app/providers/MotionProvider';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { getEnvValidationState } from '@/lib/env';
import { registerPwaServiceWorker } from '@/lib/pwa';

async function bootstrap() {
  const rootElement = document.getElementById('root');
  if (!rootElement) {
    throw new Error('Root mount element #root was not found.');
  }

  const envState = getEnvValidationState();

  if (envState.ok && envState.env.VITE_ENABLE_MSW && import.meta.env.DEV) {
    const { worker } = await import('@/mocks/browser');
    await worker.start({ onUnhandledRequest: 'bypass' }).catch(() => undefined);
  }

  if (envState.ok) {
    void registerPwaServiceWorker();
  }

  createRoot(rootElement).render(
    <StrictMode>
      {envState.ok ? (
        <ThemeProvider>
          <MotionProvider>
            <App />
          </MotionProvider>
        </ThemeProvider>
      ) : (
        <EnvErrorFallback failure={envState} />
      )}
    </StrictMode>,
  );
}

void bootstrap();
