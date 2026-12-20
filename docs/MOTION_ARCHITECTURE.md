# THULI — Motion Architecture & Mascot Guidelines (Phase 1.1)

**Version:** 1.1.0 | **Date:** 2026-12-19 | **Brand Lock:** Sunrise Yellow (`#FFCD32`), Mascot Yellow (`#FFC82F`), Pure White (`#FFFFFF`), Ink Black (`#111111` / `#161616`)

---

## 1. Motion Philosophy & Guardrails

1. **Vector-First Rigging:** All character and scene animations use multilayer rigged React SVG components (`apps/web/src/motion/rigs/`) preserving the original Paati geometry—no static PNGs, no generic loading spinners, and no third-party paid animation runtimes.
2. **Non-Blocking Commerce:** Animations must never delay checkout, obscure form inputs, or block primary CTAs. `RouteTransitionCurtain` is strictly `pointer-events: none` (520 ms), and `CinematicIntro` includes an always-accessible **Skip Intro** button (`Escape` key supported).
3. **Decorative Tracking Rule:** The retro scooter & Tamil town animation on `/track` (`PaatiScooterRig`) is **strictly decorative** and must always include an explicit disclaimer that it does not represent live courier GPS or unverified delivery status.
4. **Performance & Accessibility:**
   - All rigs use GPU-composited transforms (`transform`, `opacity`).
   - Offscreen rigs automatically pause via `useInViewPause` (`IntersectionObserver` -> `data-paused="true"`).
   - `useReducedMotion` + `@media (prefers-reduced-motion: reduce)` disable non-essential motion and auto-skip the intro.

---

## 2. Shared Motion System (`apps/web/src/motion/`)

| File | Responsibility |
|---|---|
| `hooks.ts` | `useReducedMotion()`, `useInViewPause(ref)`, `useScrollProgress(ref)` (`rAF`-throttled `0..1` scroll progress) |
| `scenes.ts` | Centralized `INTRO_SCENES` (`2800 ms`), `ROUTE_TRANSITION_SCENES`, and `HOME_CHOREOGRAPHY` definitions |
| `CinematicIntro.tsx` | 4-stage first-visit intro (Prepare oil -> Fill 100 ml bottles -> Pack parcel -> Ride retro scooter through Tamil town) with `sessionStorage` memory & replay support |
| `RouteTransitionCurtain.tsx` | Non-blocking destination-specific transition banner for `/product/authentic-aroma`, `/our-story`, `/cart`, and `/track` |
| `rigs/PaatiHeroRig.tsx` | Multilayer rigged `paati.svg` (hop, waving arm, blinking eyes, floating 100 ml bottle, spinning sparkle) |
| `rigs/PaatiPrepareRig.tsx` | Multilayer rigged `paati-prepare.svg` (stirring arm, bubbling pot, rising herbal aroma wisps) |
| `rigs/PaatiScooterRig.tsx` | Multilayer rigged `paati-deliver.svg` (rotating wheels, suspension bounce, speed lines, `TamilTownBackdrop` with temple gopuram, palms, houses, and particles) |
| `rigs/PaatiStoryKidsRig.tsx` | Paati narrating her traditional oil-making story to two seated Tamil children around an oil pot & lantern |
| `rigs/GlassStorefrontRig.tsx` | Animated `thuli.` glass storefront with sliding doors, welcoming Paati, floating bottle, and falling golden oil drops |
| `rigs/CartPackRig.tsx` | Dynamic packing rig where Paati collects and packs the selected bottle count into the parcel box |
| `../styles/motion.css` | Centralized keyframes, `[data-paused="true"]` rules, and `prefers-reduced-motion` overrides |

---

## 3. Mascot Motion Guidelines

- **Identity Consistency:** Paati's round glasses, silver-streaked hair bun, yellow checkered sari pallu (`#FFC82F`), and `2px`–`7px` ink strokes (`#161616`) remain invariant across all rigs.
- **Home Scroll Choreography:** As the user scrolls down `/`, Paati transitions smoothly from welcoming hero (`PaatiHeroRig`) -> glass storefront preview (`GlassStorefrontRig`) -> traditional preparation (`PaatiPrepareRig`) -> Tamil town scooter delivery preview (`PaatiScooterRig`).
- **Destination Semantics:** Each route has one purposeful hero scene matching user intent (Shop = storefront & oil drops; Story = narration to children; Cart = packing selected bottles; Track = decorative scooter ride).
