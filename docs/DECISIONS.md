# Architecture & Product Decisions Log — THULI

| ID | Date | Decision | Rationale | Owner | Status |
|---|---|---|---|---|---|
| DEC-001 | 2026-12-18 | **Payment Gateway: Paytm PG** (supersedes Razorpay in `08_Thuli_Project_Execution_Plan.md`) | Master prompt explicitly selects Paytm PG; merchant onboarding submitted (`verification in progress`). | Yogesh / Master Prompt | Approved |
| DEC-002 | 2026-12-18 | **Domain: `thuli.online`** (purchased via Hostinger) | Master prompt confirms domain purchased; DNS remains untouched until production approval. | Yogesh / Master Prompt | Approved |
| DEC-003 | 2026-12-19 | **Monorepo with pnpm Workspaces + Strict Domain Modules** | Clean separation between `apps/web`, `apps/api` (9 domain modules), `packages/*`, `database/`, `integrations/`, `testing/`, and `infrastructure/`. | `TL-01` | Proposed (Pending Approval) |
| DEC-004 | 2026-12-19 | **Deterministic Runtime (No Runtime AI Agents)** | Checkout, pricing, inventory, payments, billing, shipping, and tracking must be 100% deterministic. | `TL-01` | Approved |
| DEC-005 | 2026-12-19 | **Integer Paise for All Monetary Calculations** | Prevents floating-point rounding bugs (`25000` = ₹250, `6000` = ₹60, `31000` = ₹310, `56000` = ₹560). | `TL-01` | Proposed (Pending Approval) |
