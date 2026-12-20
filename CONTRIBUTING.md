# Contributing Guide — THULI

## 1. Git Branching Strategy

We use a protected integration flow:

- `main`: Production-ready, client-approved releases only. Locked against direct pushes.
- `develop`: Integration branch for verified features and staging deployments.
- `feature/<domain-or-scope>`: Short-lived feature branches (e.g., `feature/fe-storefront`, `feature/be-orders`, `feature/pay-paytm-adapter`, `feature/db-schema`).
- `fix/<issue-slug>`: Bug fixes branched from `develop` (or `main` for approved hotfixes).
- `docs/<topic>`: Documentation-only updates.

**Rule:** Never commit or push without explicit approval from Yogesh (Technical Lead / Product Owner).

---

## 2. Coding & Naming Standards

- **Strict TypeScript:** All packages extend `packages/config/tsconfig.base.json`. `any` is forbidden; use `unknown` + Zod parsing.
- **File Naming:**
  - Backend modules: `<domain>.routes.ts`, `<domain>.service.ts`, `<domain>.repository.ts`, `<domain>.schema.ts`, `<domain>.types.ts`, `<domain>.test.ts`.
  - React components: `PascalCase.tsx` (e.g., `PaatiHero.tsx`, `OrderSummaryCard.tsx`).
  - Utilities/hooks: `camelCase.ts` (e.g., `useReducedMotion.ts`, `formatPaise.ts`).
  - SQL migrations: `NNNN_descriptive_name.sql` (e.g., `0001_initial_schema.sql`).
- **Monetary Values:** Always store and compute currency in **integer paise** (`INR 250` = `25000`). Format to `₹` only at the UI/PDF presentation layer.
- **UI Tokens:** Never hardcode brand hex colors in components; consume `@thuli/design-tokens`.

---

## 3. Pull Request Standards

Every PR must:
1. Target `develop` (unless it is a release PR from `develop` -> `main`).
2. Use `.github/pull_request_template.md`.
3. Include unit/integration tests for any new or modified behavior.
4. Pass `pnpm typecheck`, `pnpm lint`, and `pnpm test` with zero warnings or skipped critical assertions.
5. Pass visual/accessibility checks (`360px` to `1440px`, `prefers-reduced-motion`, `axe-core`) for UI changes.

---

## 4. Code Review Rules

- **Minimum Approvals:** 1 Technical Lead (`@TL-01`) approval required for all merges; 2 approvals (TL + QA/Owner) for `payments`, `billing`, `authentication`, `database/migrations`, and `main` releases.
- **Review Focus:**
  - Dependency boundaries respected (no cross-module repository imports).
  - No PII in logs, URLs, or error payloads.
  - Idempotency, concurrency safety, and fail-closed defaults on payments/auth.
  - No unapproved business claims, rates, or tax logic.

---

## 5. Automated Testing Standards

- **Unit & Module Tests (`Vitest`):** Co-located `*.test.ts` in every backend module and shared package.
- **API & DB Integration (`Vitest + Miniflare/Wrangler`):** Real SQLite D1 constraint, transaction, and concurrency tests.
- **E2E & Visual (`Playwright`):** Desktop (`1024px`, `1440px`) and mobile (`360px`, `390px`, `768px`) flows using synthetic fixtures only.
- **Accessibility (`axe-core`):** WCAG 2.2 AA compliance on all customer and admin routes.
- **Security Negative Tests:** Forged webhooks, tampered client prices, expired sessions, CSRF, rate limits, and PII redaction.
