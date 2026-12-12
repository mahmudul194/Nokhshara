# ROSHER — DESIGN V4 SPECIFICATION ("BOTANICAL MONOLITH")

## 1. Concept
**Botanical Monolith** pairs high-contrast editorial serif typography (`Instrument Serif`) with architectural grotesque UI (`Hanken Grotesk`) on warm limestone paper (`#F5F4F0`), anchored by deep botanical pine (`#1B3B2B`) and terracotta vermilion (`#C84B31`). Every page group uses a distinct spatial composition—no repeated card-row templates—while Customer, Vendor, and Admin portals share the same typographic and tonal system in a calm, zero-bloat 56px-row workspace layout.

## 2. Typography & Font Pairing (Strict 2-Family + Bengali Fallback)
- **Display**: `Instrument Serif` (`next/font/google`, weights: `400`, styles: `normal`, `italic`, `display: 'swap'`, `preload: true`)
- **Text / UI**: `Hanken Grotesk` (`next/font/google`, weights: `400`, `500`, `600`, `display: 'swap'`, `preload: true`)
- **Bengali Fallback**: `Hind Siliguri` (`next/font/google`, weights: `400`, `500`, `600`, `display: 'swap'`, `preload: false`)
- **Zero banned fonts**: No Inter, Geist, Plus Jakarta Sans, Roboto, Poppins, Montserrat, Open Sans, Lato, Nunito, DM Sans, Space Grotesk, Playfair Display, or visible `system-ui`.

### Type Scale
- **Hero Display**: `clamp(3.5rem, 11vw, 12rem)`, line-height `0.92`, tracking `-0.035em`
- **Section Title**: `clamp(2.5rem, 6vw, 6rem)`, line-height `0.98`, tracking `-0.025em`
- **Page Title**: `clamp(2.25rem, 5vw, 4.75rem)`, line-height `1.02`, tracking `-0.02em`
- **Editorial Lead**: `1.125rem` (`18px`), line-height `1.65`
- **Body / UI Minimum**: `1rem` (`16px`), line-height `1.6`
- **Metadata / Table Secondary**: `0.875rem` (`14px`) minimum for readable labels; uppercase kickers `0.75rem` (`12px`) with `0.18em` letter-spacing in `Hanken Grotesk`
- **Prices**: `font-variant-numeric: tabular-nums` everywhere

## 3. Color Palette (Max 3 Core Colors + Neutrals)
- **Canvas**: `#F5F4F0` (Limestone Paper) / `#FFFFFF` (Gallery White)
- **Surface**: `#EAE8E1` (Raw Stone) / `#DFDDD4` (Warm Slate)
- **Hairline**: `#D2CFC5`
- **Ink Primary**: `#111111` (Carbon)
- **Ink Muted**: `#4A4A48` (Ash, WCAG AA >= 7:1 on `#F5F4F0`) / `#686865`
- **Core Accent 1 (Primary)**: `#1B3B2B` (Botanical Pine — primary CTAs, active tabs, badges)
- **Core Accent 2 (Highlight)**: `#C84B31` (Terracotta Vermilion — live drop indicators, sale tags, focus highlights)
- **Core Accent 3 (Dark Ground)**: `#161A18` (Obsidian Forest — dark editorial contrast bands, footer, inverted cursor)
- **Semantic**: Success/In-Stock `#1B5E20`, Warning `#8D4E00`, Error/Sale `#B71C1C`

## 4. Global Chrome, Navigation, Cursor & Motion
- **Navigation**: Two-tier asymmetric architectural bar—top `36px` Obsidian Forest utility strip (`BDT` / `EN/BN` / `Track Order` / `Sell on Rosher`), main `76px` sticky bar with left-aligned index drawer trigger + `ROSHER` serif wordmark, center hairline-divided links with animated terracotta underline, right `Search [K]` + `Account` + `Bag (N)` (`>= 44px` tap targets).
- **Custom Desktop Cursor**: Pointer-fine devices only (`transform: translate3d`, `opacity` only), displaying contextual micro-labels (`VIEW`, `QUICK ADD`, `EXPLORE`) over interactive targets.
- **Motion Language**: Shared `LazyMotion` (`domAnimation`), one Lenis instance disabled on touch and `prefers-reduced-motion`, CSS/IntersectionObserver single-run reveals (`transform` and `opacity` only), no per-element scroll listeners, no backdrop blur on cards.
- **Type Specimen**: `/dev/type` renders all display, serif italic, heading, body, kicker, tabular price, and Bengali (`Hind Siliguri`) styles.

## 5. Distinct Page-Group Compositions & Signature Moments
1. **Home (`/`)**: Full-bleed **Typographic Curtain Hero** (`clamp(3.5rem, 11vw, 12rem)` serif headline overlapping a 60/40 photo stage with lazy WebGL subtle grain canvas + static fallback) -> **Numbered Category Index Rail** -> **Staggered Editorial Masonry Drop** -> **Obsidian Forest Flash-Deal Split** -> **Lookbook Parallax Spread** -> **Vendor Ticker & Curated Houses** -> **Manifesto**.
2. **Shop / Collections (`/shop`, `/collections/[slug]`)**: Collapsible **Left Filter Ledger** with live swatch pills + top density bar (`2-Col Editorial` vs `4-Col Archive`) + **wide feature tile every 6th item**.
3. **PDP (`/product/[slug]`)**: **Vertical Scroll Plate Gallery** (60% left stacked plates, swipeable on mobile) + **Sticky Purchase Dossier** (40% right with serif title, tabular BDT price, tactile swatches, size matrix, Size Guide modal, accordions, Complete-the-Look, Fit ledger).
4. **Vendor Directory (`/vendors`)**: **Index-Numbered Atelier List** (`01`..`N`) with side-by-side cover/logo previews and city/rating metrics.
5. **Vendor Storefront (`/stores/[slug]`)**: **50/50 Studio Monograph Masthead** + follow toggle + tabbed catalog & studio notes.
6. **Cart (`/cart`)**: **Ruled Vendor-Grouped Ledger** + live free-shipping progress bar + sticky summary & coupon panel.
7. **Checkout (`/checkout`, `/checkout/success`)**: **3-Step Architectural Stepper** (`01 Address`, `02 Delivery`, `03 Gateway`) + **Receipt-style Order Confirmation**.
8. **Auth (`/login`, `/register`, `/vendor/register`, `/verify-email`, `/forgot-password`, `/reset-password`)**: **50/50 Inverted Monolith Split** (Obsidian Forest/Pine photo column with vertical rotated label + Limestone form column with `52px` inputs).
9. **Order Tracking (`/track-order`)**: **Horizontal 5-Stage Transit Timeline** with live lookup and sub-order breakdown.
10. **Policies & Editorial (`/about`, `/faq`, `/contact`, `/policies/[slug]`)**: **Sticky Section Index + Wide Reading Measure (`18px`)**.
11. **Dashboards (Customer P17–P23, Vendor P24–P30, Admin P31–P34)**: Calm workspace shell with persistent sidebar, top search/notifications/profile bar, `56px` table rows, `28-36px` tabular KPIs, and real charts.
