# Test Report — THULI

**Last Updated:** 2026-12-20 | **Phase:** Phase 2 — Backend API, D1 Database, Auth & Frontend Integration

## Executed Checks (Observed After Final Edit)

| Check | Command | Scope | Result |
|---|---|---|---|
| Workspace Build | `pnpm.cmd build` | `packages/*`, `apps/api`, `apps/web` (Vite + GSAP) | **PASS** (exit 0) |
| TypeScript Strict Check | `pnpm.cmd typecheck` | All 6 workspace TypeScript projects (`tsc --noEmit`) | **PASS** (exit 0) |
| ESLint & Boundary Rules | `pnpm.cmd lint` | Entire repo (`no-explicit-any`, boundary `no-restricted-imports`) | **PASS** (exit 0) |
| Unit & Isolation Tests | `pnpm.cmd test` | `vitest run` — 11 files, 31 tests (including `shipping.weight.test.ts` 1–12+ bottle/packaging/volumetric/`>2kg` boundaries & `payments.test.ts` AES-128-CBC checksum) | **PASS** (31/31 passed) |
| Live Gate 2 API + D1 + Concurrency + Paytm Check | `verify_gate2_api.mjs` | Local Wrangler D1 (`8787`) via Vite `/api` proxy (`9000`): `/bundles`, 401 `/admin/costing`, bundle quotes (`31000`/`54900`/Trio blocked), Anbu Duo order (`54900`), Paytm initiate + tampered checksum 401, 5-way concurrent burst, admin costing (`11400`/`14900`), order cancel + stock restore | **PASS** (all assertions passed) |
| Playwright E2E Suite | `pnpm.cmd test:e2e` | `testing/e2e/phase2.spec.ts` against live `localhost:9000` + `127.0.0.1:8787` + D1: storefront checkout -> D1 order -> zero-PII tracking; Owner Desk login -> live D1 orders | **PASS** (2/2 passed in 8.9s) |
| Phase 1.4 Boundary & 0%–100% Frame QA | `node testing/e2e/phase1-4-boundary-qa.mjs` | Playwright Chromium (`1920x1080`, `1440x900`, `1280x720`, `430x932`, `390x844`, `360x800`, `reducedMotion`): 0%–100% frame captures, header boundary (`viewportTop: 86 >= headerBottom: 86`), `svgOverlapsHeader: false`, `hasPaperTear: false`, `maxScootersDuringTrack: 1`, `bagVisible: true`, `noTownBuildings: true`, `₹310`/`₹560`/3+ block, rapid clicks, Back/Forward | **PASS** (`videoRecorded: true`, 0 boundary violations, 0 errors, 0 overflow across all 6 viewports) |

## Recorded Video & 0%–100% Frame Evidence

- **Phase 1.4 Boundary QA Video:** `testing/reports/videos/phase1-4-boundary-qa.webm`
- **0%–100% Frame Captures:** `testing/reports/phase1-4-frames/{intro,shop,track}-000..100.png`
