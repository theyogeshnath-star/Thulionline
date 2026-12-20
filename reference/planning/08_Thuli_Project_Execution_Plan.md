# THULI — Project Execution Plan
**Version 1.0 | 18 December 2026 | Status: planning complete, implementation not started**

Approved reference: https://thuli-paati-neo-preview.tonedchicory1024.chatgpt.site

## 1. Project charter

Build a dependable, mobile-first Tamil-rooted personal-care store with the approved sunrise-yellow, white and ink-black motion-led Neo-Brutalism and original animated Paati SVGs. THULI is the design working name pending commercial clearance. Authentic Aroma Hair Growth Oil is the launch product (100 ml, INR 250). Enable future products without building a marketplace. Tamil Nadu is the first delivery region. Checkout, payment, billing, order tracking and senior-friendly fulfillment must work without AI. The current private reference is a visual prototype with simulated orders only.

Scope: 7 customer routes (Home, Product, Story, Cart, Checkout, Confirmation, Tracking), 4 authenticated admin routes (Login, Dashboard, Orders/Dispatch, Product/Business Settings), and 4 policy routes (Privacy, Terms, Shipping, Refund/Cancellation). Guest checkout, payment gateway and bank-verified direct UPI, unique invoices, address labels, owner/customer notifications, basic courier tracking, stock control and audit trail. Out of scope: native mobile app, multi-agent support, subscription, loyalty program, live courier map, automated WhatsApp attachments and real-time courier sync unless explicitly approved.

## 2. Team organization and ownership

These are proposed delivery roles, not hired personnel. Planning workstreams were reviewed by AI planning agents. Yogesh acts as product approval owner; client approves commercial details. One technical lead is responsible for architecture and integration.

| Role | Owner / staffing | Accountability |
|---|---|---|
| PM | Project Manager | Scope, schedule, dependencies, risks, acceptance and go/no-go |
| Technical lead | TL-01 | Monorepo, contracts, architecture, PR review, security, integration |
| Frontend | FE-01, FE-02 | Customer and admin UI, motion, responsive behavior |
| Backend | BE-01 | APIs, business rules, state machines, fulfillment, notifications |
| Database | DB-01 | Schema/migrations, indexing, atomic stock, backup/restore |
| Payment & billing | PAY-01 | Gateway test mode, direct UPI instructions, webhooks, reconciliation, invoices |
| QA / release | QA-01 | Automated testing, accessibility, reports, CI, pilot, rollback |
| Product/implementation approval | Yogesh + client | Approved requirements, client inputs, live release authorization |

Lean option: technical lead can also own backend; payment developer and DB developer can be one engineer if capacity permits; QA should independently sign off. Proposed roles do not imply recruiting or staffing has taken place.

## 3. Architecture and no-trial free resources

Single private GitHub repository: React + TypeScript + Vite storefront/admin; Hono TypeScript Cloudflare Worker API; shared Zod validation; D1 SQLite database; Wrangler migration/deployment; Vitest, Miniflare/Wrangler, Playwright and axe-core. Use one Workers project with static assets so frontend and API are same-origin. Development local; staging and production isolated Worker/D1/secret bindings; no production customer records in staging.

| Layer | Selected service | Published free plan / constraint |
|---|---|---|
| Static hosting | Cloudflare Workers static assets | Static requests free/unlimited; dynamic invokes Worker quota |
| API | Cloudflare Workers Free | 100,000 dynamic requests/day; 10 ms CPU per invocation, 128 MB memory |
| DB | Cloudflare D1 Free | 5M rows read/day, 100k rows written/day, 5 GB total across 10 DBs |
| Bot mitigation | Cloudflare Turnstile | Free plan (server-side verification) |
| Email/PDF | Dedicated business Gmail + Apps Script | Consumer account 100 recipient deliveries/day; benchmark PDF rendering; use trigger/outbox |
| Optional email | Resend Free | 3,000 emails/month and 100/day; verified sending domain required |
| Source/CI | GitHub private repository + Actions | Free plan subject to account minutes/storage; run local tests to save minutes |
| Assets | Existing SVG and CSS | No paid design/3D libraries |
| Authentication | Google OIDC allow-list + secure HttpOnly cookies | No paid authentication subscription required for proposed design; validate token, nonce/state, logout, session expiry |
| Domain | Workers subdomain for staging/pilot | No custom-domain purchase required for technical testing; client approves production domain |
| Payment | Razorpay test mode + approved live merchant; business UPI | Standard gateway rate 2% plus applicable GST, no setup/AMC; bank UPI terms must be confirmed |
| WhatsApp | wa.me click-to-chat | Customer must send prefilled text and attach screenshot manually; does not read messages, verify payments or auto-attach PDF |
| Documents | PDF from immutable invoice snapshot; printable label | Persist invoice metadata and render consistent PDF; avoid heavy inline PDF work in 10 ms Worker |

Use free plans, not time-limited trials. Do not activate paid upgrades or create billing-enabled services without approval. Free quotas are shared and may change. At three email recipients/order (owner invoice, customer invoice, dispatch), the 100/day quota supports a mathematical maximum of 33 orders/day excluding retries/other messages; plan for approximately 20–25/day initially. Monitor usage and maintain notification retry/manual fallback. No guarantee of permanent free availability. Custom domain, payment fees, postage, packaging, regulatory/commercial expenses and staffing are separate.

Sources checked 18 December 2026:
- https://developers.cloudflare.com/workers/platform/limits/
- https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/
- https://developers.cloudflare.com/d1/platform/pricing/
- https://developers.cloudflare.com/turnstile/plans/
- https://developers.google.com/apps-script/guides/services/quotas
- https://resend.com/pricing
- https://razorpay.com/blog/razorpay-payment-gateway-pricing-explained/
- https://faq.whatsapp.com/5913398998672934/

## 4. System contracts

Frontend -> same-origin Worker API -> D1. Worker calls payment provider, signed webhook verifies provider; durable invoice/outbox records trigger PDF/email via authenticated polling Apps Script bridge. Apps Script secret stored in properties, timestamp/replay protection, least privilege. No unauthenticated public notification endpoint. Direct UPI evidence stays in dedicated business WhatsApp; do not upload receipt unless explicitly required and private storage/retention is approved. Customer retrieves tracking via opaque random token or authenticated lookup; do not expose address by sequential order ID.

API contract (version /api/v1):
- GET /products; GET /products/:slug.
- POST /shipping/quote: postcode/state, product IDs, quantities -> verified rate version/expiry.
- POST /orders: validated address/contact, cart, quote, payment choice, idempotency key -> order ID + private token + immutable amount.
- POST /payments/gateway/create: server creates provider order; never trust client amount.
- POST /payments/webhook: raw-body signature, captured/status, provider order/payment IDs, amount and currency validation, unique event dedupe.
- GET /orders/track/:token; minimal status and tracking link; rate limiting.
- GET /admin/orders; GET /admin/orders/:id; POST /admin/orders/:id/verify-upi (approved owner, bank reference and amount); POST /admin/orders/:id/dispatch; POST /admin/orders/:id/refund (controlled).
- GET /admin/orders/:id/invoice; GET /admin/orders/:id/label; GET/PUT /admin/products; POST /admin/stock-adjustment; PUT /admin/shipping-rates.
- Internal notification outbox claim/ack/retry with authenticated service requests. Handle sent-but-acknowledgment-unknown separately to prevent careless duplicate mail.

Schema (primary entities, not exhaustive): products, stock/reservations, stock_movements, shipping_zones, shipping_slabs, orders, order_items, payment_attempts, payment_events, invoices, shipments, tracking_events, notification_outbox, admin_users/sessions, audit_log. Use integer paise; immutable item/price/charge/tax snapshots, referential integrity, unique invoice per paid order, unique provider event and payment IDs, indexes, atomic reservations with expiry. Use constraints/trigger guards and transactional SQL batches to prevent oversell. Verify actual DB behavior under concurrent requests. Keep payment status separate from fulfillment status. Late payment after reservation expiry requires reconciliation (never silently lose payment).

## 5. Commerce acceptance rules

- One bottle: 250 + 60 = INR 310. Two bottles: 500 + 60 = INR 560.
- Three or more: disable checkout until actual packed-weight slabs, dimensions and serviceable PINs confirmed; configure rates, no hard-coded demo figures.
- All totals, availability, shipping and tax from server. Revalidate stock, quote expiry and amount before payment.
- Gateway: signed webhook, verify provider response and captured/amount/currency/order ID; pending/failed not paid. Standard pricing at 2% + 18% GST on fee (if applicable): INR 7.32 on 310 / INR 13.22 on 560. Actual contract determines fee.
- Direct UPI: create pending order, show verified merchant QR/UPI ID and amount, open prefilled WhatsApp with consent; customer manually attaches receipt and sends. Owner checks actual bank credit and reference, confirms paid once. Screenshot alone never proves payment.
- Invoice/label: only after payment verification, unique immutable numbers and snapshot; customer and owner receive invoice and owner receives printable address label; no claim of tax treatment before accountant approval.
- Owner confirms pack and dispatch, records courier and tracking ID; customer gets verified link. External courier API sync is optional and not promised.
- Refunds, cancellation, inventory shortages, failed emails, late payment and duplicates require explicit reconciliation. Keep audit history.

## 6. Work breakdown structure (P0 = launch blocker)

| ID | Owner | Priority | Task and definition of done | Dependency |
|---|---|---|---|---|
| PM-01 | PM/Yogesh | P0 | Freeze approved design assets and requirements; client signs scope | Design reference |
| PM-02 | PM/client | P0 | Collect merchant, label, shipping, tax and policy inputs | Client |
| TL-01 | TL | P0 | Repo, protected release process, local/staging/prod config, lint/typecheck | PM-01 |
| TL-02 | TL/BE/FE | P0 | OpenAPI/Zod contracts and fixtures; review shared errors and states | TL-01 |
| DB-01 | DB | P0 | D1 migration/schema, seed synthetic SKU, indexes, unique constraints | TL-02 |
| DB-02 | DB/BE | P0 | Atomic reservation/release, stock audit and concurrency tests | DB-01 |
| DB-03 | DB | P0 | Separate environments, export/restore rehearsal, retention | DB-01 |
| FE-01 | FE-01 | P0 | Preserve exact approved SVGs, typography, layout and motion; mobile/reduced-motion | TL-01 |
| FE-02 | FE-01 | P0 | Home/product/story/cart/checkout/confirmation/tracking + approved policy pages | TL-02 |
| FE-03 | FE-02 | P0 | Owner login/dashboard/order detail/settings; large controls, print/dispatch | TL-02 |
| FE-04 | FE-01/02 | P0 | All API states: loading, empty, error, payment pending, retry, accessibility | BE/PAY APIs |
| BE-01 | BE | P0 | Catalog, quote, inventory, order API; server-calculated totals | DB-01/02 |
| BE-02 | BE | P0 | Admin allow-list session, RBAC, CSRF, rate-limit, Turnstile, PII-safe logs | TL-02 |
| BE-03 | BE | P0 | Fulfillment state machine, secure tracking token, dispatch API | BE-01/02 |
| PAY-01 | PAY | P0 | Merchant sandbox setup and server gateway order/webhook verification | PM-02, BE-01 |
| PAY-02 | PAY | P0 | Direct UPI, WhatsApp prefill and bank verified admin confirmation | BE-01/02 |
| PAY-03 | PAY/BE | P0 | Immutable one-per-order invoice, printable PDF/label, exact charge tests | PAY-01/02 |
| PAY-04 | PAY/BE | P0 | Outbox, authenticated Apps Script polling and retry/manual resend | PAY-03 |
| QA-01 | QA | P0 | Unit/API/DB tests + test report, concurrency and idempotency | all contract work |
| QA-02 | QA | P0 | Playwright customer/admin E2E + HTML/JUnit report, mobile, keyboard, reduced motion | integration |
| QA-03 | QA/TL | P0 | Security negative tests, quota/CPU benchmark, backup restore, no PII leaks | DB/BE/PAY |
| QA-04 | QA/PM | P0 | Client UAT: verify -> print -> pack -> dispatch with minimal help | test gates pass |
| REL-01 | TL/QA | P0 | Staging approval, production secrets, backup, supervised pilot and rollback plan | PM/QA signoff |
| FUT-01 | PM | P2 | Authorized courier API and AI customer support feasibility | stable production |

## 7. Planned sprint calendar (15 working days, assuming approvals/access)

Days 1–3: requirements, accounts and contracts; create repo and schema; frontend approved asset integration; merchant sandbox and courier collection in parallel.
Days 4–7: customer routes, admin shell, catalog/cart/order and stock, auth; payment sandbox and direct UPI flow.
Days 8–10: fully integrate payment, invoice, email, tracking and dispatch; configure approved shipping slabs and policy pages.
Days 11–13: unit/integration/e2e and security tests; mobile accessibility and payment reconciliation; bug fixes.
Days 14–15: owner UAT, recoverability test, QA reports, production go/no-go, controlled pilot only after required approvals. Domain clearance, KYC, courier rates and product legal/compliance issues are external dependencies; extend schedule when needed. No deadline promise.

Meeting cadence: daily 15-minute standup; TL daily PR review; PM tracker with owner, status, dependency, ETA, blocker; demo after each sprint. PM reports risks and changes; no scope/brand/payment changes without approval. Branches feature/frontend, feature/backend, feature/db, feature/payment, develop integration and main release (or equivalent reviewed trunk-based flow). Test before merge; no unreviewed production changes.

## 8. Testing and release

Vitest unit checks, Wrangler/Miniflare API+DB integration, Playwright desktop/mobile synthetic end-to-end, axe-core accessibility, Lighthouse performance. Tests: exact 310/560 totals; invalid PIN; unconfigured 3+; out-of-stock and concurrent reserve; duplicate order submit; webhook signature failure, wrong amount and replay; UPI screenshot alone not paid; invoice uniqueness; email retry; refund and late payment; secure tracking token and no PII; admin role/session expiry; printing/packing/dispatch; page overflow, keyboard, reduced motion. Benchmark Worker CPU and database usage before go-live.
Reports: test plan, unit+integration results, Playwright HTML/JUnit, failure artifacts with synthetic info, defect register, accessibility/security checklist, owner UAT sign-off, deployment/rollback runbook. No test results exist yet. Release criteria: all critical paths pass, no unresolved high/critical defects, no unverified paid orders, no duplicate invoice, no secrets leaked, backups restore, client authorization. No live funds or real customer data during sandbox testing. Pilot only with approved merchant access. If incident: disable checkout, preserve payment records, rollback previous compatible app version without deleting orders, reconcile bank/provider, restore only appropriate backup, retry notification safely, reopen after retest.

## 9. Required client inputs and access (do not send secrets in chat)

Brand: approve THULI commercial name after trademark/domain checks; logo and actual packaging; licensed/approved product claims, ingredients, use instructions, manufacturer details, quantity/expiry/batch, photos and support details. Confirm applicable compliance with qualified adviser. Client sign-off on Tamil copy and legal pages.

Shipping: dispatch business address/PIN; filled bottle weight and packed parcel weight/dimensions for quantities; packaging materials, courier quote and acceptance of hair oil, serviceable PINs, rate slabs, tracking links/API if permitted, returns workflow. Confirm INR 60 for 1 and 2.

Payments: client-owned merchant account approved, verified business bank/UPI ID/QR, gateway KYC as requested directly by provider, sandbox/live API access and webhook secret through secret manager, refund and settlement rules, bank reconciliation owner. Never request OTP/password in chat.

Billing: legal business name/address/contact, registration/GST status and approved invoice numbering/tax/format from accountant, printable shipping label and printer/paper setup. Do not charge tax unless authorized.

Accounts: client-owned Cloudflare, private Github repo/org, dedicated business Gmail and WhatsApp number, authorized admin Google identity, domain registrar account (after name approval), gateway merchant account. Configure 2FA/recovery/billing limits/least privilege. Client retains ownership; developers receive minimal scoped access. User provides access/approval through supported account flow.

Operations: initial product stock, SKU, price, refund/cancellation/shipping/privacy policy; staff responsible for stock and parcel dispatch; email templates; customer service contacts; training session and UAT signoff.

## 10. Risks and mitigations

| Risk | Action | Owner |
|---|---|---|
| Name/domain conflict | Keep THULI configurable; do not buy before clearance | PM/client |
| Courier rates or weight unknown | Disable >=3 quantities until rate verification; keep config | PM/BE |
| Gateway eligibility/fees | Sandbox first; merchant approval external; direct UPI manual, no false paid state | PAY |
| Free limits/CPU/email quota | Benchmark API/PDF, outbox and manual resend, alerts, no automatic paid upgrade | TL/BE |
| Duplicate/lost order or oversell | Atomic reservations, idempotency, audit, reconciliation | DB/BE/PAY |
| Personal data leak | Private storage, data minimization, auth, retention, redacted logs | TL/QA |
| Owner workflows too complex | Senior-friendly dashboard and supervised UAT | FE/QA |
| Layout/animation differs from locked reference | Reuse original assets; review screenshots and reduced motion | FE/TL |

Status: role assignments and planning review complete. No production system provisioned, no credentials requested, no transaction charged and no code implemented in this planning turn. Start development only after scope and account setup approval. Build local/staging first; production/merchant activation requires separate explicit approval.
