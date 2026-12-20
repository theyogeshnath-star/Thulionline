# Frontend Directory Layout (`apps/web/src/`)

- `app/` — Router, layout shells, error boundaries, and accessibility landmarks
- `assets/` — Copied locked Paati SVGs (`paati.svg`, `paati-prepare.svg`, `paati-deliver.svg`) and Noto Sans Tamil font
- `components/` — Reusable Neo-Brutalist UI primitives (buttons, inputs, order summary, Paati motion wrappers)
- `features/storefront/` — Customer routes (`/`, `/product/authentic-aroma`, `/our-story`, `/cart`, `/checkout`, `/order/confirmation`, `/track`, policy pages)
- `features/admin/` — Senior-friendly admin routes (`/admin/login`, `/admin`, `/admin/orders`, `/admin/settings`)
- `lib/` — Same-origin `/api/v1` client, paise formatter, `prefers-reduced-motion` hook
- `styles/` — CSS custom properties mapped from `@thuli/design-tokens`
