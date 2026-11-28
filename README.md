# Genial

Studio-grade React 18 + TypeScript SaaS boilerplate engineered with OKLCH perceptual color scales, fail-closed frontend security boundaries, keyboard-first workflows, and modular product features.

## Stack

- **Core**: React 18, TypeScript (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`), Vite 6, React Router v7
- **Styling & Primitives**: Tailwind CSS v3, Radix UI primitives, `class-variance-authority`, `lucide-react`, self-hosted Inter Variable & JetBrains Mono
- **Motion**: `motion` (`LazyMotion` + `MotionConfig` respecting `prefers-reduced-motion`)
- **Data & Forms**: TanStack Query v5, TanStack Table v8 + Virtual, `ky`, React Hook Form, Zod, `@zxcvbn-ts/core`
- **Rich Modules**: Tiptap v2, Recharts v2, `@dnd-kit`, `date-fns`, CSV/JSON `ImportWizard`, CSP-strict SVG `MapView`
- **Testing & Quality**: Vitest, Testing Library, MSW v2, ESLint (`strictTypeChecked`, `jsx-a11y/strict`, `security`, `no-unsanitized`), Prettier

## Scripts

```bash
npm run dev                 # Start Vite dev server (port 5173)
npm run build               # Typecheck + production bundle + CSP asset check
npm run typecheck           # tsc --noEmit (app + node configs)
npm run lint                # eslint . --max-warnings 0
npm run format:check        # prettier --check .
npm run test                # vitest run
npm run security:csp-check  # Validate CSP deployment headers across 5 targets
npm run verify              # Full typecheck + lint + format:check + test pipeline
```

## Security Architecture

- **Auth & Tokens**: Access tokens stay strictly in memory (`src/lib/auth.ts`) with single-flight 401 refresh (`src/lib/http.ts`) and cross-tab `BroadcastChannel` logout sync.
- **Origin & Header Guards**: `apiRequest` enforces `VITE_API_BASE_URL` / `VITE_ALLOWED_ORIGINS` allowlisting, attaches `X-CSRF-Token` and `Idempotency-Key` on mutations, bounds response byte size, and validates every response via Zod schemas.
- **XSS, CSV & Upload Hardening**: `sanitizeHtml` / `SafeHtml` enforce DOMPurify + `safeUrl()` link filtering; `JSONViewer` redacts secret keys (`redactSensitiveData`); CSV exports escape spreadsheet formulas (`escapeCsvCell`); `FileUpload` validates magic bytes (`validateUploadFile`) and sanitizes filenames.
- **CSP & Deployment**: Nonce-injected CSP + Trusted Types via `plugins/vite-csp.ts` and deployment header templates under `deploy/headers/`.

## Key Directories

- `src/styles/` — OKLCH foundation tokens (`tokens.css`), typography & surface utilities (`globals.css`), print stylesheet (`print.css`)
- `src/components/ui/` — 45+ accessible UI primitives, DataTable, Form/FormWizard, and RichTextEditor
- `src/components/modules/` — KanbanBoard, CalendarView, Charts, ImportWizard, and MapView
- `src/components/shared/` — Sidebar, Topbar, CommandPalette (`⌘K` / `Ctrl+K`), ShortcutsModal (`?`), ErrorBoundary, ErrorPages
- `src/features/` — Auth, Dashboard, Users, Team & RBAC Matrix, Billing, API Keys & Webhooks, Audit Log, File Manager, Inbox, Notifications, Workflows, Settings, and `/design-system`
- `src/lib/i18n.ts` — `en`, `fr`, and `ar` (RTL) dictionaries with `Intl` currency/number/date formatters
- `public/sw.js` & `public/manifest.webmanifest` — CSP-compatible PWA manifest and static-asset service worker
