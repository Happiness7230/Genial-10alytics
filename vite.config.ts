import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import { viteCspPlugin, type CspMode } from './plugins/vite-csp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function extractOrigin(rawUrl: string | undefined): string {
  if (!rawUrl) return '';
  try {
    return new URL(rawUrl).origin;
  } catch {
    return '';
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const cspMode: CspMode = env.VITE_CSP_MODE === 'enforce' ? 'enforce' : 'report-only';
  const apiOrigin = extractOrigin(env.VITE_API_BASE_URL);
  const sentryOrigin = extractOrigin(env.VITE_SENTRY_DSN);

  return {
    plugins: [
      react(),
      viteCspPlugin({
        mode: cspMode,
        apiOrigin,
        sentryOrigin,
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
        '@backend': path.resolve(__dirname, './backend'),
        '@exports': path.resolve(__dirname, './exports'),
      },
    },
    build: {
      target: 'es2022',
      sourcemap: 'hidden',
      minify: 'esbuild',
      cssCodeSplit: true,
      reportCompressedSize: true,
      rollupOptions: {
        output: {
          manualChunks(rawId) {
            const id = rawId.replaceAll('\\', '/');
            if (!id.includes('/node_modules/')) return undefined;
            if (
              id.includes('/node_modules/react/') ||
              id.includes('/node_modules/react-dom/') ||
              id.includes('/node_modules/react-router')
            ) {
              return 'react-vendor';
            }
            if (id.includes('/node_modules/motion/')) {
              return 'motion';
            }
            if (
              id.includes('/node_modules/recharts/') ||
              id.includes('/node_modules/d3-') ||
              id.includes('/node_modules/victory-vendor/')
            ) {
              return 'charts';
            }
            if (id.includes('/node_modules/@tiptap/') || id.includes('/node_modules/prosemirror-')) {
              return 'editor';
            }
            if (id.includes('/node_modules/@zxcvbn-ts/')) {
              return 'zxcvbn';
            }
            if (id.includes('/node_modules/@tanstack/')) {
              return 'tanstack';
            }
            return undefined;
          },
        },
      },
    },
    esbuild: {
      drop: mode === 'production' ? ['console', 'debugger'] : [],
    },
    server: {
      port: 5173,
      strictPort: true,
      headers: {
        'Cache-Control': 'no-store',
      },
    },
    preview: {
      port: 4173,
      strictPort: true,
    },
  };
});
