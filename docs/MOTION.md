# ROSHER — MOTION SYSTEM SPECIFICATION

## 1. Central Motion Tokens ([motion.ts](file:///d:/creatibuz%20studio/Rosher/client/src/lib/motion.ts))
- **Easings**:
  - `EASE_OUT_EXPO`: `[0.16, 1, 0.3, 1]` (entrances & reveals)
  - `EASE_IN_OUT`: `[0.65, 0, 0.35, 1]` (movement & wipes)
  - `SOFT_SPRING`: `{ type: 'spring', stiffness: 320, damping: 28, mass: 0.8 }` (tactile feedback, wishlist heart, active tab/header indicator, cart bounce)
- **Durations**:
  - `DURATION.micro`: `150ms` (filter chips, rolling counts, reduced-motion fades)
  - `DURATION.ui`: `300ms` (drawers, modals, accordions, header hide/show, mega-menu)
  - `DURATION.section`: `600ms` (section & card reveals, clip-path settles, chart draw-in)
  - `DURATION.hero`: `950ms` (hero line reveals & page transitions `450ms`)
- **Staggers**:
  - `STAGGER.list`: `40ms` (product grids, mega-menu links, drawer items)
  - `STAGGER.lines`: `80ms` (hero word/line mask reveals)
- **Hooks & Variants**:
  - `fadeUp`, `maskReveal`, `lineReveal`, `scaleIn`, `staggerContainer`
  - `useSharedInView` (single shared `IntersectionObserver` instance across all sections)
  - `usePrefersReducedMotion`, `useIsTouchDevice`

## 2. Reusable Motion Components ([MotionPrimitives.tsx](file:///d:/creatibuz%20studio/Rosher/client/src/components/motion/MotionPrimitives.tsx))
- `BrandedIntro`: 900ms once-per-session reveal curtain (lazy-loaded in `AppProviders`, skippable on click).
- `RouteTransition`: `AnimatePresence` + `usePathname` exit/enter transition in `StorefrontShell`.
- `LineReveal`: word/line mask reveal on hero display headlines.
- `Reveal`: single-run `fadeUp` reveal driven by `useSharedInView`.
- `ClipReveal`: `clip-path` inset + `1.06 -> 1` scale settle on editorial imagery.
- `ParallaxFrame`: rAF `translate3d` parallax (max 2 per page: Hero & Lookbook, disabled on touch & reduced motion).
- `CountUp`: animated number counter triggered once in view (KPIs & stats).
- `MagneticButton`: subtle magnetic pull on primary hero/editorial CTAs (desktop non-touch only).
- `FlyToBagOverlay`: particle flight from Add-to-Bag / Quick-Add click coordinates to `[data-cart-target]`.
- `ExpandTransitionProvider`, `ExpandLink`, `ExpandTarget` ([ExpandTransition.tsx](file:///d:/creatibuz%20studio/Rosher/client/src/components/motion/ExpandTransition.tsx)): Shared GPU-composited (`transform: translate3d + scale`, `clip-path`, `opacity` only) card-to-page expand and browser-Back reverse shrink transition. Prefetches routes and decodes images on hover/touch, preserves origin scroll position, and falls back to 150ms cross-fade on `prefers-reduced-motion`.

## 3. Where Applied
- **Card-to-Page Expand & Reverse**:
  - Home Category cards -> `/collections/[slug]` ([HomeSections.tsx](file:///d:/creatibuz%20studio/Rosher/client/src/components/home/HomeSections.tsx), [CatalogClient.tsx](file:///d:/creatibuz%20studio/Rosher/client/src/components/catalog/CatalogClient.tsx))
  - Product cards -> `/product/[slug]` ([ProductCard.tsx](file:///d:/creatibuz%20studio/Rosher/client/src/components/storefront/ProductCard.tsx), [ProductDetailClient.tsx](file:///d:/creatibuz%20studio/Rosher/client/src/components/pdp/ProductDetailClient.tsx))
  - Vendor cards -> `/stores/[slug]` ([HomeSections.tsx](file:///d:/creatibuz%20studio/Rosher/client/src/components/home/HomeSections.tsx), [VendorsDirectoryClient.tsx](file:///d:/creatibuz%20studio/Rosher/client/src/components/vendor-store/VendorsDirectoryClient.tsx), [VendorStoreClient.tsx](file:///d:/creatibuz%20studio/Rosher/client/src/components/vendor-store/VendorStoreClient.tsx))
  - Lookbook & Promo capsules -> destination collections ([HomeSections.tsx](file:///d:/creatibuz%20studio/Rosher/client/src/components/home/HomeSections.tsx))
- **Header & Footer**: Scroll-direction hide/show, `layoutId` active indicator, staggered mega-menu with cross-fade image preview, cart bounce & rolling badge count, footer wordmark reveal.
- **Home & Editorial**: `LineReveal` hero, `ParallaxFrame` hero & lookbook, `ClipReveal` categories & ateliers, `Marquee` ticker with pause on hover.
- **Shop & Cards**: `m.div layout` grid reorder on filter/sort, `AnimatePresence` filter chips, image cross-fade + zoom + Quick Size Add slide-up, wishlist heart spring, shared `layoutId` image handoff to PDP.
- **PDP**: Shared `layoutId` gallery plate, cross-fade gallery, size-missing shake prompt, `FlyToBagOverlay`, animated `Accordion` & fit rating bars.
- **Cart, Checkout & Auth**: Animated `CartDrawer` item entrance/collapse & shipping bar, SVG checkmark stroke draw-in on `/checkout/success`, staggered auth form container.
- **Dashboards (Customer, Vendor, Admin)**: `150ms` route fade-in, `CountUp` KPIs, `ChartWrapper` `scaleY` bar draw-in, `Tabs` sliding `layoutId`, `ToastBanner` slide in/out.
