# THULI (`thuli.online`)

> **Old roots. New era.** — Tamil-rooted, mascot-first, Neo-Brutalist personal-care e-commerce platform for **Authentic Aroma Hair Growth Oil (100 ml)**, operated under **Brewrich Trading**.

**Current Phase:** Phase 0 — Architecture & Governance Baseline (awaiting approval before feature implementation).

---

## Monorepo Structure

| Directory | Purpose |
|---|---|
| `apps/web/` | Frontend storefront & senior-friendly admin UI (React + TypeScript + Vite) |
| `apps/api/` | Backend domain-modular API (Hono + TypeScript on Cloudflare Workers) |
| `packages/` | Shared internal packages (`config`, `types`, `schemas`, `design-tokens`) |
| `database/` | Cloudflare D1 SQLite migrations, synthetic seeds, and backup/restore scripts |
| `integrations/` | Isolated external adapters (`paytm`, `apps-script-mailer`, `whatsapp`, `turnstile`) |
| `testing/` | Cross-cutting E2E (Playwright), accessibility (`axe-core`), security, and concurrency tests |
| `infrastructure/` | Wrangler configs (`local`, `staging`, `production`), env templates, and runbooks |
| `docs/` | Project tracking (`PROJECT_STATUS.md`, `DECISIONS.md`, `BLOCKERS.md`, `TEST_REPORT.md`) |
| `reference/` | Locked visual prototype, original Paati SVGs, design books, and planning baseline (read-only) |

---

## Prerequisites & Windows PowerShell Setup

- **Node.js:** `>= 22.0.0` (verified on `v26.13.0`)
- **pnpm:** `>= 9.0.0`
- **Git:** `>= 2.40`
- **Wrangler CLI:** Installed as a workspace devDependency when dependencies are installed.

### Windows PowerShell Note

If PowerShell blocks `.ps1` shims (`UnauthorizedAccess` / `ExecutionPolicy`), either:
1. Invoke `pnpm.cmd` / `npm.cmd` directly, **or**
2. Set the user-scoped execution policy once:
   ```powershell
   Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
   ```

### Local Setup (After Phase 0 Approval & Dependency Install)

```powershell
# 1. Install workspace dependencies (future phase)
pnpm.cmd install

# 2. Copy local environment templates (never commit .env or .dev.vars)
Copy-Item infrastructure\environments\.env.example .env
Copy-Item infrastructure\wrangler\.dev.vars.example apps\api\.dev.vars

# 3. Run typecheck, lint, and unit tests
pnpm.cmd typecheck
pnpm.cmd lint
pnpm.cmd test
```

---

## Key Governance Documents

- [ARCHITECTURE.md](./ARCHITECTURE.md) — System architecture, dependency boundaries, domain modules, and environment isolation
- [AGENTS.md](./AGENTS.md) — Operating rules for AI development agents and workstream ownership
- [CONTRIBUTING.md](./CONTRIBUTING.md) — Git branching, PR standards, code review rules, and testing gates
- [SECURITY.md](./SECURITY.md) — PII protection, secret management, fail-closed payment/auth rules
- [CHANGELOG.md](./CHANGELOG.md) — Versioned milestone and release history
- [.github/CODEOWNERS](./.github/CODEOWNERS) — Directory and module ownership
