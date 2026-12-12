# Design System V2 — Distinct Page-Group Compositions & Scale Architecture

Every page group shares one design language (Pure Alabaster `#FAF9F6`, White `#FFFFFF`, Surface `#F4F3EF`, Ink `#141416`, Muted `#52525B`, Bronze `#8C6239`, Sand `#D6C3A5`, Hairline `#E7E5DF`, Semantic `#166534` / `#9F1239` / `#92400E`) and `Plus Jakarta Sans` + `Inter` typography, while enforcing a **distinct layout concept, grid, and signature element** per page group.

---

## 1. Global Type & Size Scale (Tailwind Config / CSS Tokens)

- **Root / Body**: `16px` minimum; editorial paragraphs `17px–18px` (`leading-[1.65]`). Secondary metadata and table secondary text `14px` minimum (zero `text-xs` / `12px` for primary readable copy).
- **Navigation links**: `15px–16px`.
- **Buttons**: `15px–16px`, minimum height `48px` (`h-12`).
- **Form inputs**: `16px`, minimum height `52px` (`h-[52px]`), tap targets minimum `44px`.
- **Product card**: title `16px–18px`, price `16px–18px` (`tabular-nums`), vendor label `13px–14px`.
- **Display scale**:
  - Hero headline: `clamp(3rem, 8vw, 9rem)`
  - Page title: `clamp(2.25rem, 5vw, 5rem)`
  - Section heading: `clamp(2rem, 4.5vw, 4.5rem)`
- **Container & Rhythm**: `max-w-[1440px]`, `24px` mobile / `48px–64px` desktop horizontal padding; `64px–96px` mobile / `96px–160px` desktop vertical section padding.
- **Dashboards**: Table body `15px`, uppercase headers `13px`, stat numbers `28px–36px`, table row height minimum `56px`, sidebar `16px` labels with `20px` icons.

---

## 2. Distinct Page-Group Compositions

### 2.1 Home (`/`) — Editorial Asymmetric Composition
- **Layout Concept**: Mixed-height editorial rhythm combining an asymmetric 8+4 hero bento, a compact 4-column trust bar + marquee, an oversized typographic manifesto moment (`clamp(3rem, 8vw, 9rem)`), a horizontal-scroll category filmstrip, an asymmetric dark-ink (`#141416`) flash-drop showcase with a 2-col featured piece + 3-col secondary grid, alternating Men/Women editorial lookbook + live sub-category rail, a 50/50 split lookbook banner, and tabbed discovery + partner brand strip.
- **Signature Element**: Oversized typographic editorial statement + dark-ink asymmetric flash-drop split.

### 2.2 Shop & Collections (`/shop`, `/collections/[slug]`) — Dense Editorial Grid + Feature Tiles
- **Layout Concept**: Asymmetric 3-col sticky filter rail + 9-col main canvas where every 5th product renders as a wide 2-column feature tile (`col-span-2` with side-by-side detail + larger typography) breaking the monotony of uniform grids.
- **Signature Element**: Alternating standard portrait cards and 2-column editorial feature tiles inside a single fluid grid.

### 2.3 Product Detail Page (`/product/[slug]`) — Stacked Full-Height Gallery + Sticky Buy Box
- **Layout Concept**: 12-col split: Left 7 columns render **stacked full-height portrait images** on desktop (swipeable snap carousel on mobile) instead of a single thumbnail box; Right 5 columns hold a `sticky top-28` Buy Box with large `clamp(2rem, 3.5vw, 3rem)` title, prominent color swatches, oversized `48px` size matrix pills, cm/in Size Guide modal, and collapsible accordions. Below: horizontal Complete-the-Look strip, Fit Feedback Gauge, and Related carousel.
- **Signature Element**: Vertical stacked editorial photography column paired with a sticky architectural buy box.

### 2.4 Vendors Directory (`/vendors`) — Typographic House Index
- **Layout Concept**: Split directory header with live search/specialty filter, followed by a numbered `01 / 02 / 03` spotlight row of featured fashion houses (large landscape covers), and an index-style multi-column directory list with city, niche, rating, and direct store links.
- **Signature Element**: Numbered editorial index cards with landscape cover photography.

### 2.5 Vendor Storefront (`/stores/[slug]`) — Asymmetric Brand Monograph
- **Layout Concept**: Full-bleed dark-ink hero cover with overlapping brand monograph bar (logo, verified badge, ship-on-time %, rating, follower count, Follow toggle), followed by a 2-column split: sticky left Brand Story / Sizing Notes / Return Policy monograph + right tabbed catalog (`All Items`, `New Drops`, `Sale`, `Store Reviews`).
- **Signature Element**: Sticky left brand monograph alongside a tabbed store-scoped catalog.

### 2.6 Cart & Checkout (`/cart`, `/checkout`, `/checkout/success`) — Structured Split Ledger
- **Layout Concept**: Clean two-pane commerce ledger: Left 8 columns show vendor-grouped line items (in Cart) or 4-step progressive accordion/stepper (in Checkout) with `52px` inputs and 6 gateway tiles; Right 4 columns hold a sticky, high-contrast summary ledger with `tabular-nums` breakdown and free-shipping threshold bar.
- **Signature Element**: Seller-grouped line-item ledger with real-time split-dispatch notice.

### 2.7 Auth Pages (`/login`, `/register`, `/vendor/register`, `/verify-email`, `/forgot-password`, `/reset-password`) — Full-Height Campaign Split
- **Layout Concept**: Full-viewport (`min-h-screen`) 50/50 split with a **unique full-bleed fashion campaign photograph per auth route** on the left and oversized `52px` form fields + `48px` primary CTAs on the right (centered minimal card for OTP / Forgot / Reset).
- **Signature Element**: Distinct full-bleed campaign photography per auth transition.

### 2.8 Customer Portal (`/account/*`) — Clean Application Workspace
- **Layout Concept**: Structured neutral application UI (distinct from storefront): Persistent `260px` left sidebar (`16px` labels, `20px` icons), top workspace bar with breadcrumb + quick actions, `28px–36px` stat KPIs, `56px+` row height tables (`15px` body, `13px` uppercase headers), and slide-over return/exchange drawer.
- **Signature Element**: Multi-vendor sub-order tracking cards with inline 14-day size-swap drawer.

### 2.9 Vendor Portal (`/vendor/*`) — Seller Operations Console
- **Layout Concept**: Dedicated Seller Application shell (`#FAF9F6` workspace, `#FFFFFF` cards, `1px` `#E7E5DF` hairlines): `260px` left sidebar, top bar with store status & quick "+ Add Product" CTA, 4 KPI stat cards, dynamic revenue chart, dense `56px+` row tables with bulk action bar, and the full Color x Size Variant Matrix Builder.
- **Signature Element**: Interactive Color x Size SKU Matrix Generator & PDF label drawer.

### 2.10 Admin Console (`/admin/*`) — High-Contrast Governance Console
- **Layout Concept**: Dedicated Admin Application shell with `#141416` left navigation rail, white top bar (global search, pending-action notifications badge, profile & logout, breadcrumbs, mobile collapse), executive KPI strip (`28px–36px` numerals), GMV vs Commission chart, and server-paginated/searchable/filterable governance tables (`56px+` rows).
- **Signature Element**: Unified top governance bar + signed-URL KYC inspector & immutable audit log.
