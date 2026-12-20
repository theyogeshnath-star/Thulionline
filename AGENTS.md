# AGENTS.md — AI & Multi-Developer Operating Rules

This repository is structured for **multiple developers and AI coding agents** working in parallel with strict architectural and safety boundaries.

---

## 1. Non-Negotiable Rules

1. **No Runtime AI Agents:** Never add LLMs, autonomous agents, or non-deterministic AI calls into checkout, pricing, inventory, payments, billing, shipping, tracking, or admin fulfillment.
2. **No Business Facts Invention:** Never invent product ingredients, health claims, GSTIN/tax rates, courier weights/rates (3+ bottles), merchant UPI IDs, or policy wording. Log missing facts in `docs/BLOCKERS.md` and ask Yogesh.
3. **No Secrets in Repo or Prompts:** Never commit `.env`, `.dev.vars`, API keys, Paytm merchant keys, OIDC secrets, or real customer PII.
4. **No Unapproved Git/Deploy Actions:** Never commit, push, deploy to staging/production, change DNS, or provision paid cloud resources without explicit approval from Yogesh.
5. **Preserve Locked Reference:** Never modify files under `reference/`. Use `reference/approved-preview/index.html` and the three SVGs as the visual source of truth.

---

## 2. Workstream Ownership Map

| Workstream ID | Role | Owned Paths |
|---|---|---|
| `PM-01` | Project Manager | `docs/PROJECT_STATUS.md`, `docs/DECISIONS.md`, `docs/BLOCKERS.md` |
| `TL-01` | Technical Lead / Architect | Root configs, `packages/*`, `ARCHITECTURE.md`, `AGENTS.md`, `SECURITY.md`, PR integration |
| `FE-01` | Storefront & Motion | `apps/web/src/features/storefront/`, `apps/web/src/components/`, `packages/design-tokens/` |
| `FE-02` | Admin & Accessibility | `apps/web/src/features/admin/`, print views, keyboard/WCAG 2.2 AA compliance |
| `BE-01` | Backend Core | `apps/api/src/modules/{products,orders,inventory,shipping,tracking,notifications}/`, `apps/api/src/middleware/` |
| `DB-01` | Database | `database/migrations/`, `database/seeds/`, `database/scripts/`, concurrency & restore tests |
| `PAY-01` | Payments & Billing | `apps/api/src/modules/{payments,billing}/`, `integrations/{paytm,whatsapp,apps-script-mailer}/` |
| `QA-01` | QA & Release | `testing/*`, `docs/TEST_REPORT.md` |
| `DEVOPS-01` | Infrastructure | `infrastructure/*`, `.github/workflows/` |

---

## 3. Agent Workflow Protocol

1. **Read First:** Before editing any module, read `ARCHITECTURE.md`, `docs/DECISIONS.md`, and the target module's `index.ts` and `*.types.ts`.
2. **Respect Boundaries:**
   - Do not reach into another backend module's `*.repository.ts`.
   - Do not bypass `@thuli/schemas` for API request/response validation.
   - All monetary values MUST be integer **paise** (e.g., `25000` for ₹250).
3. **Update Trackers:** Whenever a milestone, decision, blocker, or test run completes, update `docs/PROJECT_STATUS.md`, `docs/DECISIONS.md`, `docs/BLOCKERS.md`, or `docs/TEST_REPORT.md` with honest, observed results and actual dates.
4. **Verify Before Reporting:** Never claim tests, builds, or typechecks passed unless you ran them after your final edit and observed all assertions pass.
