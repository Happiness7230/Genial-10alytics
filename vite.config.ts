import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import { viteCspPlugin, type CspMode } from './plugins/vite-csp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function viteDevMockFallbackPlugin(): Plugin {
  return {
    name: 'vite-dev-mock-fallback',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url) return next();
        const pathname = req.url.split('?')[0] ?? '';

        const mockMap: Record<string, string> = {
          '/api/compass/numbers': path.resolve(__dirname, './exports/numbers.json'),
          '/api/compass/shock-recovery': path.resolve(__dirname, './backend/mocks/shock-recovery-GBR.json'),
          '/api/compass/country-icu': path.resolve(__dirname, './backend/mocks/country-comparison-icu.json'),
          '/api/compass/uk-vs-eu-elective': path.resolve(__dirname, './backend/mocks/uk-vs-eu-elective.json'),
          '/api/compass/nordics-recovery': path.resolve(__dirname, './backend/mocks/nordics-recovery.json'),
          '/api/compass/respiratory-illness': path.resolve(__dirname, './backend/mocks/respiratory-illness.json'),
          '/api/compass/workforce-scatter': path.resolve(__dirname, './backend/mocks/workforce-scatter.json'),
          '/api/compass/burnout-trend': path.resolve(__dirname, './backend/mocks/burnout-trend.json'),
          '/api/waste-risk': path.resolve(__dirname, './backend/mocks/waste-risk-index.json'),
          '/api/compass/waste-risk': path.resolve(__dirname, './backend/mocks/waste-risk-index.json'),
          '/api/compass/spending-uk-vs-eu': path.resolve(__dirname, './backend/mocks/spending-uk-vs-eu.json'),
          '/api/compass/cancer-trends': path.resolve(__dirname, './backend/mocks/cancer-trends.json'),
          '/api/compass/elective-top-movers': path.resolve(__dirname, './backend/mocks/elective-top-movers.json'),
        };

        const targetFile = pathname in mockMap ? mockMap[pathname] : undefined;
        if (targetFile && fs.existsSync(targetFile)) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.writeHead(200);
          fs.createReadStream(targetFile).pipe(res);
          return;
        }

        next();
      });
    },
  };
}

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
      viteDevMockFallbackPlugin(),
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
