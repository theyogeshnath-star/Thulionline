## Summary
<!-- Describe what this PR changes and which workstream/module it belongs to -->

## Checklist
- [ ] Targets `develop` (or `main` for an approved release)
- [ ] Dependency boundaries respected (no cross-module `*.repository.ts` imports; no client imports from `apps/api`)
- [ ] Deterministic business logic only (no runtime AI agents)
- [ ] All monetary amounts stored/calculated in integer paise
- [ ] `pnpm typecheck`, `pnpm lint`, and `pnpm test` pass locally
- [ ] No secrets, `.env`/`.dev.vars`, or real customer PII included
- [ ] Relevant `docs/` tracker updated (`PROJECT_STATUS.md`, `DECISIONS.md`, `TEST_REPORT.md`)
