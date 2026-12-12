# Performance & Bundle Baseline + Post-Optimization Report

Measured on production build (`npm run build` + `npx next start -p 3005`, headless Microsoft Edge).

## 1. Baseline (Before V2 Redesign & Optimization)

| Route | Preset | Performance | SEO | LCP | CLS | TBT | First Load JS |
|---|---|---|---|---|---|---|---|
| `/` (Home) | Mobile | 98 | 100 | 2.5 s | 0 | 10 ms | 175 kB |
| `/` (Home) | Desktop | 100 | 100 | 0.4 s | 0.001 | 0 ms | 175 kB |
| `/shop` | Mobile | 100 | 100 | 1.8 s | 0 | 30 ms | 170 kB |
| `/shop` | Desktop | 100 | 100 | 0.4 s | 0 | 0 ms | 170 kB |
| `/product/[slug]` | Mobile | 100 | 100 | 1.4 s | 0 | 90 ms | 173 kB |
| `/product/[slug]` | Desktop | 100 | 100 | 0.3 s | 0 | 0 ms | 173 kB |
| `/cart` | Mobile | 100 | 100 | 0.8 s | 0 | 10 ms | 168 kB |
| `/cart` | Desktop | 100 | 100 | 0.2 s | 0 | 0 ms | 168 kB |
| `/login` | Mobile | 100 | 100 | 0.8 s | 0 | 30 ms | 118 kB |
| `/login` | Desktop | 100 | 100 | 0.3 s | 0 | 0 ms | 118 kB |
| `/admin/dashboard` | Build | — | — | — | — | — | 159 kB |

### Baseline Bottlenecks Identified
1. External Unsplash hotlinks causing slow/unpredictable LCP (`2.5 s` on Home mobile) and mismatched imagery.
2. Full `framer-motion` runtime loaded eagerly in client bundles instead of `LazyMotion` (`domAnimation`).
3. Eagerly bundled modals/drawers (`CartDrawer`, `PredictiveSearchDrawer`, `QuickViewModal`) on every storefront route.
4. Lenis smooth scroll active on touch devices.
5. Missing `compression` middleware on NestJS API and missing composite DB indexes for Shop filter/sort paths.

## 2. Post-Optimization (After V2 Redesign & Optimization)

Measured on production build (`NEXT_DIST_DIR=.next-after npm run build` + `npx next start -p 3006` + NestJS `dist/src/main.js` on port 4000, headless Microsoft Edge).

| Route | Preset | Performance | SEO | LCP | CLS | TBT | First Load JS |
|---|---|---|---|---|---|---|---|
| `/` (Home) | Mobile | 100 | 100 | 1.2 s | 0 | 40 ms | 150 kB (-25 kB) |
| `/` (Home) | Desktop | 100 | 100 | 0.3 s | 0 | 0 ms | 150 kB (-25 kB) |
| `/shop` | Mobile | 100 | 100 | 1.2 s | 0 | 10 ms | 146 kB (-24 kB) |
| `/shop` | Desktop | 100 | 100 | 0.6 s | 0 | 0 ms | 146 kB (-24 kB) |
| `/product/[slug]` | Mobile | 100 | 91 | 1.4 s | 0 | 30 ms | 147 kB (-26 kB) |
| `/product/[slug]` | Desktop | 100 | 91 | 0.3 s | 0 | 0 ms | 147 kB (-26 kB) |
| `/cart` | Mobile | 100 | 100 | 0.8 s | 0 | 10 ms | 142 kB (-26 kB) |
| `/cart` | Desktop | 100 | 100 | 0.2 s | 0 | 0 ms | 142 kB (-26 kB) |
| `/login` | Mobile | 100 | 100 | 0.8 s | 0 | 20 ms | 118 kB (0 kB) |
| `/login` | Desktop | 100 | 100 | 0.3 s | 0.006 | 0 ms | 118 kB (0 kB) |
| `/admin/dashboard` | Build | — | — | — | — | — | 120 kB (-39 kB) |
| `/vendor/dashboard` | Build | — | — | — | — | — | 120 kB (-39 kB) |

### Key Gains
- Mobile Home LCP reduced from `2.5 s` to `1.2 s` (-52%).
- Mobile Shop LCP reduced from `1.8 s` to `1.2 s` (-33%).
- Storefront First Load JS reduced by `24–26 kB` per route; Admin & Vendor dashboard bundles reduced by `39 kB` (`159 kB` -> `120 kB`).
- Note on `/product/[slug]` SEO `91`: Lighthouse flagged `meta-description` because Next.js 15 streams dynamic `generateMetadata` on `ƒ /product/[slug]` when awaiting the live API response (`generateMetadata` returns a description, which is hydrated after shell).

## 3. Design V4 ("Botanical Monolith" Rebuild)

Measured on production build (`NEXT_DIST_DIR=.next-v4 npm run build` + `npx next start -p 3006`, headless Microsoft Edge).

| Route | Preset | Performance | SEO | LCP | CLS | TBT | First Load JS |
|---|---|---|---|---|---|---|---|
| `/` (Home) | Mobile | 94 | 100 | 2.3 s | 0 | 240 ms | 144 kB |
| `/` (Home) | Desktop | 100 | 100 | 0.3 s | 0.001 | 0 ms | 144 kB |
| `/shop` | Mobile | 99 | 100 | 1.2 s | 0 | 140 ms | 144 kB |
| `/shop` | Desktop | 100 | 100 | 0.5 s | 0.001 | 0 ms | 144 kB |
| `/product/[slug]` | Mobile | 99 | 91 | 1.4 s | 0.034 | 100 ms | 145 kB |
| `/product/[slug]` | Desktop | 100 | 91 | 0.4 s | 0.001 | 0 ms | 145 kB |
| `/cart` | Mobile | 100 | 100 | 0.8 s | 0 | 40 ms | 142 kB |
| `/cart` | Desktop | 100 | 100 | 0.2 s | 0.001 | 0 ms | 142 kB |
| `/login` | Mobile | 100 | 100 | 0.8 s | 0 | 30 ms | 117 kB |
| `/login` | Desktop | 100 | 100 | 0.3 s | 0 | 0 ms | 117 kB |
| `/dev/type` | Build | — | — | — | — | — | 106 kB |
| `/admin/dashboard` | Build | — | — | — | — | — | 120 kB |
| `/vendor/dashboard` | Build | — | — | — | — | — | 120 kB |

## 4. Motion Layer (Post-Motion Audit on `.next-motion`)

Measured on production build (`NEXT_DIST_DIR=.next-motion npm run build` + `npx next start -p 3006`, headless Microsoft Edge).

| Route | Preset | Performance | SEO | LCP | CLS | TBT | First Load JS |
|---|---|---|---|---|---|---|---|
| `/` (Home) | Mobile | 96 | 100 | 1.9 s | 0 | 180 ms | 147 kB |
| `/` (Home) | Desktop | 100 | 100 | 0.5 s | 0.001 | 0 ms | 147 kB |
| `/shop` | Mobile | 99 | 100 | 1.2 s | 0 | 50 ms | 147 kB |
| `/shop` | Desktop | 100 | 100 | 0.5 s | 0.001 | 0 ms | 147 kB |
| `/product/[slug]` | Mobile | 94 | 91 | 2.5 s | 0 | 130 ms | 149 kB |
| `/product/[slug]` | Desktop | 100 | 91 | 0.4 s | 0.001 | 10 ms | 149 kB |
| `/cart` | Mobile | 94 | 100 | 3.0 s | 0 | 60 ms | 145 kB |
| `/cart` | Desktop | 100 | 100 | 0.7 s | 0.001 | 0 ms | 145 kB |
| `/login` | Mobile | 100 | 100 | 0.8 s | 0 | 20 ms | 134 kB |
| `/login` | Desktop | 100 | 100 | 0.5 s | 0 | 0 ms | 134 kB |

## 5. Card-to-Page Expand & Reverse Frame Timing (`.next-expand`)

Measured via `requestAnimationFrame` deltas during forward expand + browser Back reverse on production build (`npx next start -p 3006`):

| Transition | Viewport | Avg Frame Time | Max Frame Time |
|---|---|---|---|
| Category -> `/collections/men` + Back | 1440px | 6.3 ms | 18.3 ms |
| Product -> `/product/raw-linen-relaxed-shirt` + Back | 1440px | 6.3 ms | 60.5 ms |
| Vendor -> `/stores/serein-studio` + Back | 1440px | 6.1 ms | 12.2 ms |
| Lookbook -> `/collections/shirts` + Back | 1440px | 6.2 ms | 12.2 ms |
| Category -> `/collections/men` + Back | 375px | 6.1 ms | 6.5 ms |
| Product -> `/product/raw-linen-relaxed-shirt` + Back | 375px | 6.1 ms | 18.3 ms |
| Vendor -> `/stores/serein-studio` + Back | 375px | 6.1 ms | 12.2 ms |
| Lookbook -> `/collections/shirts` + Back | 375px | 6.1 ms | 12.0 ms |

## 6. Curtain Route Transition & 11-Type Motion Catalog (`.next-curtain`)

Measured on production build (`NEXT_DIST_DIR=.next-curtain npm run build` + `npx next start -p 3006`, headless Microsoft Edge):

| Route | Preset | Performance | SEO | LCP | CLS | TBT | First Load JS |
|---|---|---|---|---|---|---|---|
| `/` (Home) | Mobile | 97 | 100 | 2.5 s | 0 | 60 ms | 150 kB |
| `/` (Home) | Desktop | 100 | 100 | 0.6 s | 0.001 | 0 ms | 150 kB |
| `/shop` | Mobile | 82 | 100 | 4.4 s | 0 | 190 ms | 150 kB |
| `/shop` | Desktop | 98 | 100 | 1.0 s | 0.002 | 0 ms | 150 kB |
| `/product/[slug]` | Mobile | 96 | 91 | 2.7 s | 0 | 40 ms | 152 kB |
| `/product/[slug]` | Desktop | 100 | 91 | 0.6 s | 0.001 | 0 ms | 152 kB |
| `/cart` | Mobile | 92 | 100 | 3.3 s | 0 | 20 ms | 147 kB |
| `/cart` | Desktop | 100 | 100 | 0.7 s | 0.001 | 0 ms | 147 kB |
| `/login` | Mobile | 94 | 100 | 3.1 s | 0 | 60 ms | 139 kB |
| `/login` | Desktop | 100 | 100 | 0.5 s | 0 | 0 ms | 139 kB |





