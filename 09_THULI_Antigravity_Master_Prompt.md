# THULI — Antigravity Master Development Prompt
**Project:** THULI / Authentic Aroma | **Domain:** thuli.online (purchased via Hostinger) | **Date:** 18 December 2026
**Mode:** Execute local development, then staging with approval; production locked.

## 1. Role and mission

Act as the engineering project manager and delivery team for THULI, a real single-product Tamil Nadu e-commerce business operated under Brewrich Trading. Build a complete, maintainable, secure, mobile-first application — not another mockup or merely a plan. Operate as a senior full-stack engineer and technical lead. If this Antigravity installation provides agent orchestration, assign the workstreams below to independent agents with isolated changes and one integrating lead. Otherwise execute each workstream sequentially with the same responsibilities and independent review checkpoints. Do not claim agents have run when they have not.

Read all supplied reference files before editing. The locked visual reference is `reference/approved-preview/index.html` and its three original SVGs; the existing private preview is https://thuli-paati-neo-preview.tonedchicory1024.chatgpt.site . Use the local HTML even if the private link is inaccessible. The design books and asset archive are in `reference/design/`. The earlier PM plan is in `reference/planning/`. This prompt supersedes that plan's Razorpay selection, proposed fees, and pending domain purchase: use Paytm PG and the already-purchased thuli.online domain. Any remaining contradictions affecting functionality must be logged and resolved with Yogesh; do not invent business facts.

Proceed autonomously on reversible implementation, local setup, synthetic testing, and documentation. Ask Yogesh only for missing business facts, permissions, credentials via a secure provider interface, external account connections or approvals. Never create paid resources, enable trials that later charge, overwrite existing unrelated files, expose personal data, push without approval, change DNS, or start live transactions without explicit approval. A missing external credential must not stop unrelated development; clearly use a mock adapter and report what remains unverified.

## 2. Team assignments and delivery control

| Workstream | Owner | Deliverable |
|---|---|---|
| PM | PM-01 | Backlog, requirements, dependency map, decision log, daily progress, acceptance and go/no-go |
| Architecture / integration | TL-01 | Repository, API contracts, architecture, security, review and integration |
| Storefront / animation | FE-01 | Responsive pages, original Paati motion, checkout UX, design fidelity |
| Admin / accessibility | FE-02 | Senior-friendly fulfillment interface, print experience, keyboard and mobile |
| Backend | BE-01 | Catalog, checkout, inventory, order lifecycle, shipping, fulfillment, outbox |
| Database | DB-01 | D1 schema, migration, constraints, indexes, concurrency, backup/restore |
| Payment / billing | PAY-01 | Paytm sandbox adapter, direct UPI, bank verification, invoices, email |
| QA / release | QA-01 | Unit, API, integration, browser E2E, security, accessibility, evidence |
| Infrastructure | DEVOPS-01 | Free-tier setup, secret management, staged deploy, rollback and monitoring |

TL defines shared API types and database ownership before parallel edits. Frontend may build against typed fixtures; backend and DB agree on schema and atomic operations; payment depends on server order contracts. QA independently challenges critical paths. Use a single private Git repository; local feature branches or isolated worktrees, develop integration, approved main release. Inspect git status and existing files first. Do not overwrite unrelated work. Do not commit or push without Yogesh's approval; provide proposed commit summaries. Maintain docs/PROJECT_STATUS.md, docs/DECISIONS.md, docs/BLOCKERS.md and docs/TEST_REPORT.md with actual dates, evidence, task owners and honest statuses.

## 3. Business rules — source of truth

- Parent brand: THULI (துளி); product: Authentic Aroma Hair Growth Oil, 100 ml, ₹250 per bottle. Do not imply trademark clearance or regulatory approval. One product now, support future baby oil and other personal-care SKUs without redesigning the store.
- Initial delivery region: Tamil Nadu. ₹60 shipping for one bottle and two bottles. One total ₹310; two total ₹560. Price shown is the supplied consumer price; accountant must approve tax treatment and invoice breakdown before live use.
- For 3+ bottles, rates must be based on actual packed weight, dimensions, serviceable PIN and verified carrier slabs. Request quotes from The Professional Couriers and alternatives (e.g. India Post, DTDC); obtain actual rates and oil acceptance from the dispatch location. Record dated evidence and any GST/fuel/remote surcharges. Never invent rates or infer parcel weight from 100 ml. Until verified, disable checkout for unconfigured quantities or destinations and show a clear support message. Do not change approved first two rates without authorization.
- Guests may select quantity, review cart, enter name, mobile, optional email, postal address, city, state and PIN. Require only fields needed for delivery; explain why WhatsApp handoff shares details. No mandatory account creation for customers.
- Supported payment options: Paytm online gateway (including enabled methods) and separate direct merchant UPI / WhatsApp proof flow. No COD unless approved.
- Owner is approximately 60 years old. Her workflow must be simple: receive paid invoice and printable packing/dispatch details, print, pack, hand off to courier, record tracking ID. Do not make her navigate several complex screens. Direct UPI requires actual bank-credit confirmation, not just opening a screenshot.
- Customer tracking: order placed, awaiting payment (where applicable), paid, packed, dispatched, delivered, and exception/refund/cancel states. Courier tracking number and link after dispatch. Do not fabricate live carrier events or mark delivered without an authorized source.
- Product ingredients, benefits, label, manufacturing/batch/expiry, actual bottle imagery, legal policies, support contact, seller registration/tax applicability, and any product claims must be approved. Avoid unsupported hair regrowth guarantees or regulatory claims. No fabricated testimonials or certifications.

## 4. Locked art direction

Use the original approved Neo-Brutalist visual design. Sunrise yellow, white, near-black ink; approved HTML uses #FFC82F and #181818, brand token book uses #FFCD32 and #111111. Preserve the rendered preview for the approved hero; normalize tokens deliberately with documented visual comparison and ask permission for a material palette change. No brown, beige, cluttered herbal marketplace styling, photorealistic grandma, or generic template. Use original vector Paati SVGs (not unrelated generated replacements), strong bold typography, spacious layout, hard borders and restrained offset shadows. Keep the playful Tamil identity; use accurate Tamil script and a licensed Tamil font when needed. Motion is essential but not distracting.

- Home: animated waving Paati, primary product and shop call-to-action.
- Product/story: Paati stirs/prepares oil; visual storytelling with factual approved content.
- Cart/checkout: lighter purposeful animation, no obstruction of functional fields.
- Confirmation: celebratory Paati; show distinct payment pending vs verified paid states.
- Tracking: Paati on scooter in a fun illustration, not a representation of actual live courier location.
- Preserve visual consistency while varying composition. Public pages must not all look identical. Admin prioritize clarity, large controls and simple print action over animation.
- Use original SVG groups and CSS/GSAP only when appropriate; respect prefers-reduced-motion and pause offscreen work. No paid animation dependencies. Use local assets, keyboard/focus support, accessible names, semantic markup, contrast, responsive layouts and safe touch targets. Test widths 360, 390, 768, 1024 and 1440 px. Use screenshot comparison to the approved reference; fix material drift.
- The approved HTML is a visual prototype with simulated payments/orders. Do NOT carry over mock transaction success, fabricated data or unsafe client-side order logic into production.

## 5. Pages and functionality

Customer: / (home), /product/authentic-aroma (product), /our-story, /cart, /checkout, /order/confirmation (secure session context), /track (private tracking token / secure lookup). Policy routes: /privacy, /terms, /shipping, /refunds. Provide support link with approved business contact. Do not publish unapproved policy wording as final.

Admin: /admin/login, /admin (orders needing action and simple queue), /admin/orders (order details, verify direct UPI, print invoice/label, pack, dispatch), /admin/settings (catalog, stock, merchant contact, approved shipping slabs). Admin UI requires allow-listed authentication, not a hidden route or hardcoded public password. Keep a print-friendly order sheet with name, phone, shipping details, quantity, verified payment reference, total and invoice number. Protect personal information by authorization. Admin audit trail for all status/payment/stock changes. Customer messages should not disclose private data in a public tracking link.

## 6. Architecture — no paid subscriptions or temporary trials

Use React + TypeScript + Vite; Hono TypeScript API in Cloudflare Workers; Worker static assets for same-origin hosting; D1 SQLite + Wrangler; Zod shared schema validation; CSS/GSAP and current approved SVG assets; Vitest, Playwright, axe-core. All prices integer paise. Choose versions based on official supported documentation and generate lockfile. Prefer simple deterministic business logic. Use client-owned private GitHub repository. Google OIDC allow-list with server-side verification, secure sessions, CSRF defenses and appropriate expiry; local synthetic test auth must be impossible to activate in production. Cloudflare Turnstile with server verification on abuse-sensitive flows. Separate local, staging and production resources and secrets. Use fake customers only in development/staging. Zero secret values in Git, screenshots, logs, prompts or frontend bundles. Provide example environment variable names and use ignored local dev files and provider secret stores.

For PDF invoices and email, implement durable notification outbox + a small authenticated Google Apps Script bridge (business Gmail sender, periodic processing, idempotency key and claim/ack/retry). Use a private Drive location or another approved private store for generated PDFs with controlled downloads or on-demand reproducible rendering from immutable invoice data. Do not store PDFs in public static assets. Benchmark free quotas and CPU, avoid resource-heavy PDF generation inside request handlers. If email cannot be delivered, admin must still see and print invoices; expose actionable retry status. Use approved Gmail sender and check quotas; do not promise unlimited free delivery. Optional alternatives must remain genuinely free and be justified. Check current official limits before provisioning:
- https://developers.cloudflare.com/workers/platform/limits/
- https://developers.cloudflare.com/d1/platform/pricing/
- https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/
- https://developers.google.com/apps-script/guides/services/quotas

Use hosted staging on an approved free Workers subdomain. thuli.online is a registrar domain, not hosting. Later connect to Cloudflare using verified DNS configuration without disrupting existing records. Do not purchase hosting, domains, or email plans. Domain renewal, carrier charges, packaging, payment fees, and compliance costs are separate. Track usage and fail safely under quota pressure; no automatic upgrades.

## 7. Database and API

Use schema/migrations covering products, inventory/reservations, stock movements, shipping zones/rate slabs, orders, order items, payment attempts/events, invoices, shipments/tracking events, notification outbox, admin identities/sessions, audit log. Define required fields, uniqueness, constraints, indexes, UTC timestamps and retention. Use UUIDs/opaque tokens, not guessed sequential references for tracking. Never reveal address/name/mobile through unauthenticated tracking. Price/quantity/tax/shipping snapshots immutable after payment. Use transactional batches/conditional writes and test real D1 concurrency: no overselling, stale quote bypass, duplicate payments/invoices or duplicate dispatch. Handle expired reservations and late payments with reconciliation instead of losing funds. Separate order, payment and fulfillment states.

Implement versioned same-origin API (/api/v1):
- GET products and product by slug; POST shipping quote; POST orders using idempotency key; server prices, validated quantities, PIN/serviceability and current stock; private order access.
- POST payment initiation, Paytm callback/webhook and verified status/reconciliation; retry only with safe attempt identifiers.
- GET tracking by opaque token, minimal information; rate-limit public lookup.
- Admin authenticated order list/detail, direct UPI verification, packing/dispatch, cancellation/refund controls, invoice and label print/download, inventory adjustment and shipping rate settings.
- Internal authenticated outbox claim, status and acknowledgment; prevent replay and unsafe duplicate email sends.
- Define shared error contracts, schema validation and sensitive-field log redaction. Add clear loading/pending/failure/retry states. Never trust client prices, payment status or admin flags.

## 8. Payments — Paytm, not Razorpay

Merchant onboarding has been submitted; the dashboard currently states verification in progress. Production MID and keys are not available/confirmed. Build a mock provider first, with clear simulation banner and test-only secrets. Implement a distinct Paytm staging adapter and production adapter configuration; fail closed if configuration is missing. Production must reject simulated payments. Check https://business.paytm.com/docs/ and use the official website checkout integration and currently approved merchant APIs. Confirm exact checksum/signature library compatibility with Workers; verify implementation using official test vectors and supported runtime, not improvised cryptography. If incompatible, report a minimal verified alternative before changing architecture.

Gateway:
1. Create order and reserve stock; calculate amount only on server.
2. Initiate Transaction from backend using merchant-specific configuration and checksum/signature; return token required by official checkout. Do not collect card details or UPI PINs.
3. Callback/notification is not proof by itself; validate authenticity and independently query official Transaction Status API server-side. Check merchant/order IDs, provider transaction ID, exact INR amount, final success status and currency per provider schema.
4. Only verified success changes order to paid; uniquely record provider transaction/event and atomically create invoice/outbox. Duplicate or out-of-order notifications must be idempotent. Pending/failure/unknown stay non-paid and can be reconciled. Validate refund status and handle late payments.
5. Test staging success/failure/pending, wrong amount, forged checksum, repeated events, timeout and delayed payment. Report mock tests separately from real sandbox tests. Do not make live charges.
6. Paytm fees, settlements, eligible payment methods and onboarding completion are merchant-specific. Do not claim zero gateway fees without verified contract.

Direct UPI:
- Create order in awaiting verification, show approved business UPI ID/QR and exact amount, use a dedicated verified business WhatsApp number. No dummy QR or personal address in production.
- Offer a user-initiated WhatsApp click-to-chat with a structured message including order ID, units, total, customer name, phone and shipping address, after explicit disclosure/consent. Customer manually attaches payment screenshot and sends. Include UTR/reference input or instructions. Label it 'payment submitted — awaiting verification'. WhatsApp click-to-chat cannot silently send, auto-attach a screenshot/PDF or read merchant inbox. Do not automate messages with unofficial WhatsApp tools.
- Owner checks actual bank/UPI credit and matching amount/reference and records unique reference via admin. Screenshot alone is not proof. Only verified payments create paid invoice; mismatches remain pending/reconciliation.
- A formatted WhatsApp order message is not the tax invoice. Email + admin print is the default no-subscription invoice delivery; automated WhatsApp PDF delivery is out of scope until authorized official API and pricing are confirmed.

## 9. Billing, notification, and shipping

Once payment verification succeeds, create exactly one immutable invoice per paid order with approved legal seller details (Brewrich Trading), brand, customer, date, unique invoice number, items, units, price, shipping, payment reference, total and accountant-approved tax fields. Obtain verified GST registration, applicable HSN/tax and invoice requirements before live use; do not hardcode unverified GSTIN or tax rate. No invoice numbered as paid for a pending order. Produce printable PDF and separate shipping label; preserve snapshot on re-download. Owner receives email with paid order, invoice PDF and packing/dispatch details; customer receives invoice and tracking link if email supplied. Do not send real customer PII to unauthorized recipients. Support user-initiated message for customers without email. Owner enters genuine carrier and tracking number as part of dispatch; customer can track on site or approved carrier link. Define refund/cancellation/stock restoration and escalation flows. Use a simple print-friendly queue and audit.

## 10. Execution sequence and milestones

Phase 0: inspect workspace, read docs, validate source, create backlog, architecture diagram, assumptions and blockers; record version choices and contract. Start implementation without waiting for all external accounts.
Phase 1: build repo skeleton, design tokens, original asset integration, all frontend routes, mobile and accessibility, typed mock API. Show local URL and screenshots; visual review against source.
Phase 2: migrations, seed synthetic data, real API, checkout, inventory, security, tracking/admin, payment abstraction. Run local API/DB tests.
Phase 3: Paytm mock + staging integration pending secure keys, direct UPI workflow, invoice/label, outbox email bridge, dispatch/tracking. End-to-end with mock external services first. Report real external blockers separately.
Phase 4: security, performance, accessibility, browser tests, defect correction, free-quota benchmark and backup/restore rehearsal. Run owner UAT script.
Phase 5: after approval, provision free staging with isolated synthetic data, test actual merchant sandbox and email if credentials available. Provide staging URL, full test evidence and deployment instructions.
Phase 6: STOP for explicit production approval. Production account and secret verification, legal and courier approval, DNS/TLS, backup and rollback. Only then deploy a supervised pilot. No real funds/traffic without separate authorization.

## 11. Test gates and acceptance

Produce automated tests and actual output (not invented totals). Minimum coverage:
- ₹310 and ₹560 totals; exact quantity × ₹250, ₹60 shipping; 3+ unconfigured and non-serviceable destinations blocked; wrong price/client tampering rejected.
- Guest checkout validation, keyboard navigation, mobile visual fidelity, cart refresh, timeouts, duplicate click/pending screens, reduced motion, policy links.
- Stock reserve/release and concurrent checkout; late payment after reservation expiry; duplicate submission and idempotency.
- Paytm honest success/failure/pending, invalid checksum, wrong amount or order, replay, duplicate provider transaction, retry, refund status; direct UPI screenshot alone never marks paid; duplicate bank reference prevented.
- Invoice exactly once, printable correct item/qty and address, payment verified before billing, owner notification retry, lost acknowledgment reconciliation, no sensitive public URL.
- Protected admin authorization, CSRF, rate limits, token expiration, tracking privacy, injection and PII-free logs, production mock bypass forbidden.
- Dispatch and genuine tracking ID, status and correct link, owner print-and-pack flow.
- Verify clean install, build, lint, typecheck, unit, integration and E2E using repository scripts. Capture Playwright HTML/JUnit and unit/integration reports; screenshot diffs, accessibility findings, actual test environment/results, failed or skipped tests and reasons. Distinguish mock/staging/live results. Fix all critical/high issues before recommending release.
- No claim of production readiness until real provider sandbox, email delivery, security and client UAT gates pass, policies and rates approved, restore tested and go-live authorized.

## 12. Outputs and missing inputs

Deliver runnable source and lockfile, README with Windows PowerShell setup, .env.example/.dev.vars.example (no secrets), Wrangler local/staging/prod config, migrations and synthetic seeds, shared API contract/architecture diagram, tests, QA reports, owner quick-start in plain English/Tamil if approved, deploy/rollback guide, and a prioritized remaining-input checklist. Document actual commands and URLs; never claim jobs ran if they did not.

Obtain from Yogesh or authorized client (only through secure settings for keys): actual packaging photos or art, confirmed ingredients/claims, merchant identity and approved GST/tax/invoice details, dispatch address, packed weights and carrier rates, business UPI/QR, dedicated business WhatsApp and email, admin Google identity, stock and policy approvals; Paytm staging credentials if available (merchant verification still pending); Cloudflare/GitHub access and production DNS approval later. No OTP, password or merchant secret in chat, documentation or commits.

**Start now:** inspect all reference files, give a brief plan and write the project tracker, then implement Phase 1 and continue through local development and tests as dependencies allow. Do not return merely a design proposal. Report the actual local URL, implementation status, tests, open blockers and next action. Proceed with staging only after permission for external setup; never go live without explicit authorization.
