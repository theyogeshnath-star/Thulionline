# Changelog — THULI

All notable architectural and implementation milestones are documented in this file.

## [0.5.0] - 2026-12-20
### Added (Gate 3 — Weight-Based Shipping Engine, Paytm AES-128-CBC & Refund Readiness)
- Implemented deterministic weight-based shipping evaluator (`evaluateWeightBasedShipping`) supporting 1–12+ bottles, outer packaging weight, volumetric weight, and `> 2 kg` quote fallback, plus `PATCH /api/v1/shipping/admin/slabs/:id` (slabs remain inactive until owner approval).
- Upgraded `paytmAdapter.ts` with official Paytm PG **AES-128-CBC** checksum generation/verification (`@@@@&&&&####$$$$` IV + SHA-256 + salt), staging/production host routing, and `POST /api/v1/payments/refund/:orderId` refund initiation architecture.
- Hardened `applyGatewayPaymentOutcome` for delayed payments after reservation expiry (atomic re-reservation or `409 DELAYED_PAYMENT_OUT_OF_STOCK` instead of overselling).

## [0.4.0] - 2026-12-20
### Added (Gate 2 — Virtual Bundles, Pricing Engine, Costing, Weight Slabs & Paytm Adapter)
- Added D1 migration `database/migrations/0002_bundles_costing_shipping.sql` and seed `database/seeds/0002_bundles_costing_shipping.sql` for `product_bundles` (`AA-THODAKKAM` ₹250, `AA-ANBU-DUO` ₹489, `AA-NALAM-TRIO` ₹699, plus unpublished 4/6/12 packs), `product_cost_components` (₹114 mfg + ₹35 mktg = ₹149/bottle), and inactive Gate 3 `shipping_weight_slabs` (origin `625531`).
- Implemented centralized bundle pricing engine (`resolveOrderLinesPricing`), admin bundle/costing endpoints, order cancellation + stock restoration (`POST /api/v1/admin/orders/:id/cancel`), and `GET /api/v1/admin/orders/audit/log`.
- Implemented `PaytmAdapter` (`apps/api/src/modules/payments/paytmAdapter.ts`) with Web Crypto HMAC-SHA256 checksum verification, idempotent `payment_events` deduplication, and `POST /api/v1/payments/paytm/{initiate,callback,reconcile/:orderId}`.
- Wired `CartPage`, `CheckoutPage`, and `AdminSettingsPage` to the live bundle, costing, and shipping-slab APIs while preserving the approved ₹60 1–2 bottle shipping rule and 3+ bottle checkout lock until Gate 3 approval.

## [0.3.0] - 2026-12-20
### Added (Phase 2 — Backend, D1 Database, Authentication & Integration)
- Created Cloudflare D1 migration `database/migrations/0001_initial_schema.sql` (18 tables, strict foreign keys, integer paise constraints, independent payment & fulfillment state machines) and synthetic seed `database/seeds/0001_dev_synthetic.sql`, verified with `database/scripts/verify-local.ps1`.
- Implemented Hono `/api/v1` backend in `apps/api/src/app.ts` and `apps/api/src/index.ts` with request-ID, PII-safe logging, rate limiting, and structured error handling.
- Implemented `authentication` (allow-listed Google OIDC scaffolding, local-only dev login, HttpOnly `thuli_admin_session` cookie, `X-CSRF-Token` validation), `products`, `inventory` (atomic `available_qty`/`reserved_qty` updates, TTL expiry release, `stock_movements` audit ledger), `shipping` (`POST /api/v1/shipping/quote` enforcing Tamil Nadu PINs & 1–2 bottle slab), `orders` (idempotent `POST /api/v1/orders`, dev-only `simulate-payment`, protected admin verify-upi/pack/dispatch), and rate-limited zero-PII `tracking` (`GET /api/v1/orders/track/:token`).
- Configured Vite `/api` proxy (`apps/web/vite.config.ts`) to `http://127.0.0.1:8787` and connected storefront & Owner Desk pages via `apps/web/src/lib/apiClient.ts` while preserving the approved Phase 1.4.1 UI and animations.
- Added `playwright.config.ts` and `testing/e2e/phase2.spec.ts`.

## [0.2.5] - 2026-12-19
### Fixed (Phase 1.4 — Targeted Motion & Boundary Corrections)
- Rebuilt `SeatedScooterRig` (`ScooterRig.tsx`) directly from the original `paati-deliver.svg` artwork (`viewBox="0 0 600 560"`) as one connected assembly, reused across both `/track` navigation and `ScooterTrackScene`.
- Added measured right-side illustration corridor (`destLeft`, `destTop`, `destWidth`, `destHeight`) in `CinematicNavigationProvider.tsx` so the scooter never obstructs `"Where's my parcel?"`, inputs, buttons, or order status and hands off seamlessly into `TrackPage` with zero duplicate scooters.
- Added header-measured `.thuli-motion-viewport` (`ResizeObserver` -> `--thuli-header-h`, `overflow: hidden`, `clip-path: inset(0)`) below `<Header />` so transition illustrations and outgoing typography never intersect the header or Bag button.
- Removed `PaperTearMaskSvg` and `.thuli-paper-tear-*` strips; replaced with clean normalized `2.25s` full-page slides (`x` for Home, `y` for Shop, Our Story, Cart, Track) with synchronized outgoing + incoming surfaces.
- Enforced single-scooter handoff on `/track` (`TrackPage` hides `ScooterTrackScene` while `isTransitioning` is true) and removed external speed-line overlays.
- Rebuilt `SuperheroOpening` with a minimal sunrise-yellow ground plane (zero buildings/roofs), exact 3.0s timing, and feet-aligned dust clouds.
- Adjusted `playBottleThrow` target offset (`bagRect.left - 18`, `bagRect.bottom + 18`) and early fade (`0.68s`) so the Bag icon and count are never obscured.

## [0.2.4] - 2026-12-19
### Fixed & Improved (Phase 1.3 — Complete Character & Motion Correction)
- Rebuilt `PaatiRig` with `translate(jx, jy)` local-origin joint wrappers and generous joint overlaps, and switched `poseToGsap` to native SVG `transform` attribute rotation around exact `(0, 0)` pivots to permanently eliminate GSAP `getBBox()` limb/shoe/bottle detachment.
- Added extended neck paths inside `ChildrenRig` head groups + `svgOrigin` pivots in `playStorytellingCycle` so children's heads remain attached while nodding.
- Eliminated duplicate Paati silhouettes and half-clipped faces in `SuperheroOpening` by fading superhero Paati inside clearing dust before dissolving the sunrise-yellow backdrop (`opacity: 0`).
- Rebuilt `CinematicNavigationProvider` with simultaneous inert outgoing surface snapshot + live incoming `pageStageRef` (`2.35s` coordinated movement, zero blank screens, header stable at `z-index: 20`).
- Upgraded `useAddToBagThrow` to measure click-time `getBoundingClientRect()` coordinates from Paati's hand to `[data-thuli-bag="true"]` across all desktop & mobile viewports.
- Verified GATE 1–6 across `1920x1080`, `1440x900`, `1280x720`, `430x932`, `390x844`, and `360x800` with 0 errors and 0 overflow.

## [0.2.3] - 2026-12-19
### Changed (Phase 1.2 Revised — Character-Led Motion & Storytelling)
- Refactored `apps/web/src/motion/` into `rigs/`, `expressions/`, `poses/`, `character-actions/`, `scenes/`, `timelines/`, `transitions/`, `hooks/`, and `utils/`.
- Built articulated multilayer `PaatiRig` (independent eyes/pupils/blinking, eyebrows, 4 mouth expressions, head tilt, articulated upper/lower arms & legs, secondary sari & earring motion) plus `ChildrenRig`, `ScooterRig`, `TamilTownRig`, and `ShopPropsRig`.
- Implemented Superhero Landing opening (`SuperheroOpening.tsx`), natural-scroll homepage choreography (`useHomeScrollChoreography.ts`, no scroll hijacking), Home->Shop animated paper-tear transition, Add-to-Bag bottle throw (`useAddToBagThrow.ts`), `StoryNarrateScene`, `CartPackScene`, and decorative `ScooterTrackScene`.
- Recorded full walkthrough video at `testing/reports/videos/phase1-2-revised-walkthrough.webm`.

## [0.2.2] - 2026-12-19
### Added (Phase 1.2 — Full-Screen Cinematic Navigation)
- Added `gsap` (`3.x`) + `ScrollTrigger` for timeline-choreographed brand film, continuous scroll storytelling, and destination-revealing transitions.
- Reorganized `apps/web/src/motion/` into separate `rigs/`, `scenes/`, `transitions/`, `scroll/`, and `utils/` directories.
- Implemented 3.3s full-viewport `IntroBrandFilm` (6 fast cuts -> circular clip-path reveal into live homepage) and `StorybookRig`.
- Replaced `RouteTransitionCurtain` with centralized `CinematicNavigationProvider` + `CinematicLink`, revealing the real destination React page through doorway zoom (`Shop`), page turn (`Our Story`), Tamil town scooter sweep (`Track`), and parcel opening (`Cart`), while keeping `/checkout` and `/admin/*` immediate (`0ms`).
- Recorded full walkthrough video at `testing/reports/videos/phase1-2-cinematic-walkthrough.webm`.

## [0.2.1] - 2026-12-19
### Added (Phase 1.1 — Immersive UX/UI & Motion Redesign)
- Built shared vector motion system in `apps/web/src/motion/` and `apps/web/src/styles/motion.css` (`MOTION-01`).
- Added 6 multilayer rigged Paati SVG scenes (`PaatiHeroRig`, `PaatiPrepareRig`, `PaatiScooterRig` + `TamilTownBackdrop`, `PaatiStoryKidsRig`, `GlassStorefrontRig`, `CartPackRig`).
- Implemented 2.8s `CinematicIntro` (with Skip Intro & replay), continuous scroll-driven homepage choreography, and non-blocking `RouteTransitionCurtain`.
- Documented motion architecture & mascot guidelines in `docs/MOTION_ARCHITECTURE.md`.
- Configured `apps/web/vite.config.ts` permanently on `localhost:9000` (`strictPort: true`).

## [0.2.0] - 2026-12-19
### Added
- Installed monorepo dependencies with `pnpm@9.15.0` and generated `pnpm-lock.yaml`.
- Added `.github/workflows/ci.yml`, `eslint.config.mjs` (module dependency boundary rules), customer data ownership policy in `SECURITY.md`, and runtime production isolation guards (`apps/api/src/config/env.ts` + `env.test.ts`).
- **Phase 1 (`FE-01`, `FE-02`, `TL-01`):**
  - Integrated locked `paati.svg`, `paati-prepare.svg`, and `paati-deliver.svg` into `apps/web/src/assets/` and Neo-Brutalist styles in `apps/web/src/styles/global.css`.
  - Implemented all customer storefront routes (`/`, `/product/authentic-aroma`, `/our-story`, `/cart`, `/checkout`, `/order/confirmation`, `/track`, `/privacy`, `/terms`, `/shipping`, `/refunds`) and typed mock API (`apps/web/src/lib/mockApi.ts`).
  - Implemented senior-friendly Admin UI (`/admin/login`, `/admin`, `/admin/orders`, `/admin/settings`) with Direct UPI bank-credit verification, printable packing slip/invoice (`window.print()`), and dispatch tracking.
  - Verified Playwright desktop (`1440px`) and mobile (`390px`, `360px`) rendering with zero errors and zero horizontal overflow.

## [0.1.0] - 2026-12-19
### Added
- Extracted THULI development kit, locked visual prototype, original Paati SVGs, design books, and execution plan into `reference/`.
- Established modular monorepo architecture (`apps/web`, `apps/api`, `packages/*`, `database/`, `integrations/`, `testing/`, `infrastructure/`, `docs/`).
- Defined 9 domain-driven backend module skeletons (`authentication`, `products`, `orders`, `inventory`, `payments`, `billing`, `shipping`, `tracking`, `notifications`) with strict `routes / service / repository / schema / types / test` boundaries.
- Added governance and engineering standards (`AGENTS.md`, `ARCHITECTURE.md`, `CONTRIBUTING.md`, `SECURITY.md`, `README.md`, `.github/CODEOWNERS`, `.github/pull_request_template.md`).
- Initialized project tracking docs (`docs/PROJECT_STATUS.md`, `docs/DECISIONS.md`, `docs/BLOCKERS.md`, `docs/TEST_REPORT.md`).
