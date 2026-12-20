# Testing (`testing/`)

Cross-cutting verification suites (all using synthetic fixtures only):

- `e2e/`: Playwright end-to-end tests across `360px`, `390px`, `768px`, `1024px`, and `1440px` viewports.
- `accessibility/`: `axe-core` WCAG 2.2 AA and `prefers-reduced-motion` checks.
- `security/`: Negative tests for auth, CSRF, rate limits, forged webhooks, price tampering, and PII-free logs.
- `concurrency/`: Real D1/Miniflare concurrent stock reservation and idempotency stress tests.
- `fixtures/`: Synthetic customer, order, and catalog fixtures.
