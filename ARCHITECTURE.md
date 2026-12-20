# System Architecture — THULI (`thuli.online`)

**Status:** Architecture Baseline (v0.1.0) | **Runtime AI Policy:** Deterministic business logic only — **no runtime AI agents** in checkout, payment, billing, inventory, shipping, tracking, or fulfillment.

---

## 1. High-Level Architecture

THULI uses a **same-origin Cloudflare Workers** deployment model:

```text
Browser (Customer / Admin)
  │
  ├── Static Assets (apps/web: React + TypeScript + Vite)
  └── /api/v1/* (apps/api: Hono + TypeScript on Cloudflare Workers)
        │
        ├── Middleware: Request ID, PII-safe Logger, Rate Limit, CSRF, Google OIDC Session, Turnstile
        ├── Domain Modules (apps/api/src/modules/*)
        │     ├── authentication
        │     ├── products
        │     ├── orders
        │     ├── inventory
        │     ├── payments
        │     ├── billing
        │     ├── shipping
        │     ├── tracking
        │     └── notifications
        ├── Database: Cloudflare D1 (SQLite) via database/migrations/
        └── Integrations (integrations/*)
              ├── paytm (Mock / Staging / Production PG adapters)
              ├── apps-script-mailer (Authenticated outbox polling + Gmail/Drive PDF bridge)
              ├── whatsapp (User-initiated wa.me click-to-chat URL builder)
              └── turnstile (Server-side bot verification)
```

### Core Architectural Principles

1. **Deterministic Business Workflows:** All pricing (integer paise), stock reservations, idempotency, payment verification, invoice numbering, and fulfillment state transitions are strictly deterministic server-side code.
2. **Server Authority:** The client never determines prices, shipping charges, tax, payment status, or admin privileges.
3. **Separated State Machines:** `order_status`, `payment_status`, and `fulfillment_status` are modeled independently so pending/failed/late payments and exceptions are reconciled cleanly without losing funds or issuing premature invoices.
4. **Free-Tier Budget Awareness:** Designed within Cloudflare Workers Free (10 ms CPU/invocation, 100k req/day), D1 Free, and Gmail Apps Script quotas (100 recipients/day). Heavy work (PDF/email delivery) is decoupled via a durable `notification_outbox` table.

---

## 2. Dependency Boundaries

Strict one-way dependency rules prevent circular imports and coupling:

```text
apps/web  ──▶  packages/types, packages/schemas, packages/design-tokens, packages/config
apps/api  ──▶  packages/types, packages/schemas, packages/config, integrations/*
integrations/* ──▶ packages/types, packages/schemas, packages/config
packages/schemas ──▶ packages/types, packages/config
packages/types ──▶ packages/config
packages/design-tokens ──▶ packages/config
```

### Forbidden Dependencies

- `apps/web` **MUST NEVER** import from `apps/api`, `database/`, or `integrations/` (except pure client-safe URL helpers if explicitly moved to `packages/`).
- `packages/*` **MUST NEVER** import from `apps/*` or `integrations/*`.
- `apps/api/src/modules/<A>` **MUST NEVER** import internal `*.repository.ts` files of `<B>`. Cross-module calls go through `<B>/index.ts` (public service/types surface only).
- `reference/` is **read-only** and never imported at runtime; approved SVGs/tokens are copied into `apps/web/src/assets/` and `packages/design-tokens/`.

---

## 3. Backend Domain Module Standard

Every module in `apps/api/src/modules/<domain>/` follows an identical internal structure:

| File | Responsibility |
|---|---|
| `index.ts` | Public module boundary (exports router + public service/types; hides repository) |
| `<domain>.routes.ts` | Hono route definitions, request validation (Zod), HTTP status mapping |
| `<domain>.service.ts` | Deterministic business logic, state transitions, cross-module orchestration |
| `<domain>.repository.ts` | Parameterized D1 SQL queries, atomic batches, conditional writes |
| `<domain>.schema.ts` | Module-specific Zod schemas (re-exporting or extending `@thuli/schemas`) |
| `<domain>.types.ts` | Domain types & interfaces (re-exporting or extending `@thuli/types`) |
| `<domain>.test.ts` | Unit and D1/Miniflare integration tests for the module |

### Module Responsibilities

1. **`authentication`**: Google OIDC login, allow-listed admin verification, HttpOnly session lifecycle, CSRF token validation, and synthetic dev-only auth (hard-disabled in staging/production).
2. **`products`**: Product catalog (`Authentic Aroma Hair Growth Oil`, 100 ml, 25000 paise), multi-SKU-ready metadata, and admin catalog management.
3. **`inventory`**: Atomic stock levels, time-bounded checkout reservations, stock release on expiry/cancellation, and `stock_movements` audit trail.
4. **`shipping`**: Tamil Nadu serviceability & PIN validation, verified rate slabs (1 bottle = 6000 paise, 2 bottles = 6000 paise; 3+ blocked until carrier slabs verified), quote versioning/expiry.
5. **`orders`**: Idempotent order creation, immutable price/shipping/tax snapshots, guest checkout validation, and order lifecycle state machine.
6. **`payments`**: Payment attempt tracking, Paytm PG initiation + webhook signature verification + server-side Transaction Status API reconciliation, and Direct UPI (`awaiting_verification` + admin bank-credit confirmation with unique UTR/reference).
7. **`billing`**: Strictly one immutable invoice per verified paid order, unique invoice numbering, printable invoice & shipping label data, and accountant-approved tax fields.
8. **`tracking`**: Opaque-token public order lookup (minimal non-PII status), courier name & tracking ID recording on dispatch, and external carrier link generation.
9. **`notifications`**: Durable `notification_outbox`, authenticated claim/ack/retry endpoints for the Google Apps Script Gmail/PDF bridge, and manual admin resend controls.

---

## 4. Isolated Environments

| Environment | Purpose | Database & Secrets | Payment Mode | Auth Mode |
|---|---|---|---|---|
| **Development (`local`)** | Local dev & automated tests | Local Miniflare/Wrangler D1; `.dev.vars` (gitignored) | Mock Paytm adapter + synthetic UPI | Google OIDC or explicit local test auth |
| **Staging (`staging`)** | Pre-release QA & client UAT | Isolated Cloudflare D1 (`thuli-db-staging`); Wrangler secrets | Paytm Staging Sandbox + synthetic UPI | Google OIDC allow-list only (test auth disabled) |
| **Production (`production`)** | Live `thuli.online` commerce | Isolated Cloudflare D1 (`thuli-db-prod`); Wrangler secrets | Paytm Production (fail-closed if unconfigured; mock rejected) | Google OIDC allow-list only (test auth impossible) |

---

## 5. Locked Design System Baseline

- **Palette:** Sunrise Yellow `#FFCD32` (`color.primary`), Pure White `#FFFFFF` (`color.canvas`), Ink Black `#111111` (`color.text`), Mascot Yellow `#FFC82F` & Mascot Ink `#161616` (`color.art`).
- **Typography:** Arial / Helvetica / sans-serif + Noto Sans Tamil for Tamil copy.
- **Motion:** Original Paati SVGs (`paati.svg`, `paati-prepare.svg`, `paati-deliver.svg`) with `prefers-reduced-motion` support and offscreen pause.
