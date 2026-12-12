# Requirements Traceability Matrix — Minimalist Fashion & Apparel Marketplace

Source of Truth: `/docs/spec.pdf` (DOC-BRIEF-FE-2026-V1, 16 Pages, 34 Routes across 5 Portals), with prompt overrides (NestJS + JWT + Google OAuth + Prisma + Supabase Postgres/Storage only, no monorepo `/client` + `/server`).

Columns: `ID | Spec Reference | Requirement | Implementing File(s) | Status | Notes`

---

## 1. Design System & Interaction Rules (Spec Sec 02)

| ID | Spec Reference | Requirement | Implementing File(s) | Status | Notes |
|---|---|---|---|---|---|
| DS-01 | Sec 2.1 | Primary Page Canvas `#FFFFFF` and `#FAF9F6` alternating bands | `client/src/app/globals.css`, `client/tailwind.config.ts` | Done | |
| DS-02 | Sec 2.1 | Soft Surface / Card Fill `#F4F3EF` for backdrops, sidebars, promo tiles, inputs | `client/src/app/globals.css`, `client/tailwind.config.ts` | Done | |
| DS-03 | Sec 2.1 | Primary Text & Brand Ink `#141416` / `#18181B` for headlines, titles, prices, primary CTAs | `client/src/app/globals.css`, `client/tailwind.config.ts` | Done | |
| DS-04 | Sec 2.1 | Secondary & Muted Text `#52525B` / `#71717A` for labels, specs, breadcrumbs, inactive tabs | `client/src/app/globals.css`, `client/tailwind.config.ts` | Done | |
| DS-05 | Sec 2.1 | Subtle Editorial Accent `#8C6239` (bronze) and `#D6C3A5` (sand) strictly for featured badges/active highlights | `client/src/app/globals.css`, `client/tailwind.config.ts` | Done | |
| DS-06 | Sec 2.1 | Hairline Borders & Dividers `#E7E5DF` 1px dividers across header, mega-menu, filter accordion, cart rows, footer | `client/src/app/globals.css`, `client/tailwind.config.ts` | Done | |
| DS-07 | Sec 2.1 | Semantic Colors only: `#166534` (sage In-Stock/Delivered), `#9F1239` (crimson Flash/OOS/Error), `#92400E` (amber Escrow/Low Stock) | `client/src/app/globals.css`, `client/tailwind.config.ts` | Done | |
| DS-08 | Sec 2.2 | Typography: Plus Jakarta Sans / Inter with `-0.02em` tracking on hero/section titles; uppercase `+0.08em` for category kickers | `client/src/app/layout.tsx`, `client/src/app/globals.css` | Done | |
| DS-09 | Sec 2.2 | Price Numerals: `font-variant-numeric: tabular-nums` on all prices, strike-throughs, subtotals | `client/src/app/globals.css`, `client/src/components/ui/Price.tsx` | Done | |
| DS-10 | Sec 2.2 | Apparel Aspect Ratio: Uniform `aspect-[3/4]` (or 4/5) frames with `object-cover` and shimmer placeholders | `client/src/components/storefront/ProductCard.tsx` | Done | |
| DS-11 | Sec 2.2 | Card Hover Micro-Interactions: Cross-fade to secondary model/back angle photo + reveal Quick Size Add bar without jumping card height | `client/src/components/storefront/ProductCard.tsx` | Done | |
| DS-12 | Sec 2.2 | Custom 4px Scrollbars: Translucent 4px scrollbars inside filter sidebars, Quick-View modals, Cart drawers, Vendor tables | `client/src/app/globals.css` | Done | |
| DS-13 | Sec 2.2 | Slide-Over Drawers: Cart, Predictive Search, Filter Drawer, Quick-View open via Framer Motion (220ms ease-out) with backdrop blur | `client/src/components/ui/Drawer.tsx`, `client/src/lib/motion.ts` | Done | |
| DS-14 | Sec 2.2 | Max 2 Badge Rule: Product card displays at most 2 minimal pills (e.g., NEW, -20%) | `client/src/components/storefront/ProductCard.tsx` | Done | |
| DS-15 | Sec 2.2 | Whitespace Rhythm: Generous 48px-72px vertical section padding separating homepage blocks | `client/src/app/page.tsx` | Done | |

---

## 2. Storefront Pages (P01 - P10)

| ID | Spec Reference | Requirement | Implementing File(s) | Status | Notes |
|---|---|---|---|---|---|
| P01 | Sec 03, 04 | Home / Editorial Storefront (`/`) | `client/src/app/page.tsx` | Not started | |
| P01-S01 | Sec 04 Sec 01 | Top Announcement & Utility Bar (36px): rotating editorial announcement, right-aligned Currency Switcher (BDT/USD/EUR), Language toggle, Track Order link, Become a Vendor link | `client/src/components/layout/UtilityBar.tsx` | Not started | |
| P01-S02 | Sec 04 Sec 02 | Sticky Header & Mega-Menu (72px, blur): Brand wordmark, Category Mega-Menu (Men, Women, Kids, Footwear, Accessories, Sale with sub-cats + featured look image), Predictive Search (live thumbnails + vendor names), Account dropdown, Wishlist badge, Slide-Over Cart Drawer trigger | `client/src/components/layout/SiteHeader.tsx`, `client/src/components/layout/MegaMenu.tsx`, `client/src/components/layout/PredictiveSearch.tsx` | Not started | |
| P01-S03 | Sec 04 Sec 03 | Hero Slider + Side Promos (12-Col Bento 8+4): Left 8-col minimal full-bleed campaign carousel (headline, seasonal kicker, Shop Collection CTA); Right 4-col stacked 2 editorial promo tiles | `client/src/components/home/HeroBento.tsx` | Not started | |
| P01-S04 | Sec 04 Sec 04 | Value & Service Strip (4-Col Horizontal Bar): Express Delivery, 14-Day Free Size Exchange, Verified Brand Authenticity, Encrypted Multi-Gateway Checkout | `client/src/components/home/TrustStrip.tsx` | Not started | |
| P01-S05 | Sec 04 Sec 05 | Shop by Category Carousel (6-Col Portrait Tiles): 3:4 tiles for Men's Wear, Women's Wear, Ethnic/Festive, Outerwear, Footwear, Accessories with zoom-on-hover and item counts | `client/src/components/home/CategoryCarousel.tsx` | Not started | |
| P01-S06 | Sec 04 Sec 06 | Deals of the Day / Flash Sale (Countdown + 5-Col Grid): Live HH:MM:SS countdown + View All link; cards with discount pill, color swatches, Wishlist heart, Quick-View eye trigger, Units Remaining bar | `client/src/components/home/FlashSaleSection.tsx` | Not started | |
| P01-S07 | Sec 04 Sec 07 | Curated Category Showcases (2 Blocks: Men & Women): Left vertical sub-category quick-filter card + right 4-col live filtered product slider | `client/src/components/home/CuratedShowcase.tsx` | Not started | |
| P01-S08 | Sec 04 Sec 08 | Mid-Page Lookbook Banners (2-Col 50/50 Editorial): Two architectural photography banners linking to `/collections/[slug]` | `client/src/components/home/LookbookBanners.tsx` | Not started | |
| P01-S09 | Sec 04 Sec 09 | Tabbed Discovery & Partner Stores (Tabs + Brand Strip): Animated tabs (New Arrivals, Best Sellers, Trending Now, Under Budget) + monochrome-to-color hover strip of Verified Partner Vendor Stores linking to `/stores/[slug]` | `client/src/components/home/DiscoveryAndBrands.tsx` | Not started | |
| P01-S10 | Sec 04 Sec 10 | Newsletter & Editorial Footer (4-Col Structured Grid): Email subscription bar (first-order coupon trigger), 4 link cols (Shop Categories, Customer Care, Vendor Hub, Legal/Policies), payment badges (Visa, Mastercard, Stripe, SSLCommerz, bKash, Nagad, COD), copyright | `client/src/components/layout/SiteFooter.tsx` | Not started | |
| P02 | Sec 03, 05 | Shop & Collection Catalog (`/shop`, `/collections/[slug]`) | `client/src/app/shop/page.tsx`, `client/src/app/collections/[slug]/page.tsx` | Not started | |
| P02-S1 | Sec 05 P02 S1 | Breadcrumb & minimalist Collection Header Banner (title, description, item count) | `client/src/components/catalog/CatalogHeader.tsx` | Not started | |
| P02-S2 | Sec 05 P02 S2 | Left Sticky Faceted Filter Sidebar (Category tree, Gender, Apparel Size Pills XS-XXL, Color Swatch Selector, Dual-thumb Price Slider, Fabric/Material, Vendor/Brand, Discount %, In-Stock toggle; slide-over drawer on mobile) | `client/src/components/catalog/FilterSidebar.tsx` | Not started | |
| P02-S3 | Sec 05 P02 S3 | Top Active Filter Chips Bar + Grid Density toggle (3-col / 4-col) + Sort Dropdown (Featured, Newest, Best Selling, Price Low-High, Rating) | `client/src/components/catalog/CatalogToolbar.tsx` | Not started | |
| P02-S4 | Sec 05 P02 S4 | Apparel Product Grid (3:4 cards with hover 2nd-angle swap, Quick Size Add, Quick View modal, Wishlist heart) | `client/src/components/catalog/ProductGrid.tsx`, `client/src/components/storefront/QuickViewModal.tsx` | Not started | |
| P02-S5 | Sec 05 P02 S5 | Pagination / Load-More control + Collection Editorial Footer copy | `client/src/components/catalog/CatalogPagination.tsx` | Not started | |
| P03 | Sec 03, 05 | Product Detail Page (`/product/[slug]`) | `client/src/app/product/[slug]/page.tsx` | Not started | |
| P03-S1 | Sec 05 P03 S1 | Breadcrumb + Clickable Vendor Store Attribution Pill (`Sold by [Brand] • 4.9★`) | `client/src/components/pdp/ProductBreadcrumb.tsx` | Not started | |
| P03-S2 | Sec 05 P03 S2 | Left Sticky Gallery (vertical thumbnails, click-to-zoom high-res, optional fit video) + Right Buy Box (Title, SKU, Star Rating, Price + % Off, Color Swatches updating gallery, Size Matrix Pills with disabled OOS strike-through + Interactive Size Guide Modal in cm/inches + model height/size ref, Stock urgency notice, Qty stepper, Add to Cart, Buy Now, Add to Wishlist) | `client/src/components/pdp/ProductGallery.tsx`, `client/src/components/pdp/BuyBox.tsx`, `client/src/components/pdp/SizeGuideModal.tsx` | Not started | |
| P03-S3 | Sec 05 P03 S3 | Collapsible Editorial Accordions (Product Story, Fabric & GSM Specs, Wash/Care Icons, Shipping & 14-Day Size Exchange Guarantee) | `client/src/components/pdp/ProductAccordions.tsx` | Not started | |
| P03-S4 | Sec 05 P03 S4 | Complete the Look / Frequently Styled With horizontal bundle strip | `client/src/components/pdp/CompleteTheLook.tsx` | Not started | |
| P03-S5 | Sec 05 P03 S5 | Verified Reviews Section (Overall rating breakdown bars, Fit Feedback Gauge [Runs Small / True to Size / Runs Large], photo reviews filter, Write Review modal for verified buyers) | `client/src/components/pdp/ProductReviews.tsx` | Not started | |
| P03-S6 | Sec 05 P03 S6 | You May Also Like related apparel carousel | `client/src/components/pdp/RelatedProducts.tsx` | Not started | |
| P04 | Sec 03, 05 | Vendors Directory (`/vendors`) | `client/src/app/vendors/page.tsx` | Not started | |
| P04-S1 | Sec 05 P04 S1 | Directory Header + Search by brand name & apparel specialty filter | `client/src/app/vendors/page.tsx` | Not started | |
| P04-S2 | Sec 05 P04 S2 | Top Rated / Featured Fashion Houses Carousel | `client/src/app/vendors/page.tsx` | Not started | |
| P04-S3 | Sec 05 P04 S3 | All Verified Vendors Grid (Cover thumbnail, Brand Logo, City/Origin, Rating, Product count, Visit Store button) | `client/src/app/vendors/page.tsx` | Not started | |
| P05 | Sec 03, 05 | Vendor Storefront (`/stores/[slug]`) | `client/src/app/stores/[slug]/page.tsx` | Not started | |
| P05-S1 | Sec 05 P05 S1 | Store Hero Banner (Cover photo, Logo, Verified badge, Follower count, Follow Store toggle, Ship-on-time & Rating metrics) | `client/src/components/vendor-store/StoreHero.tsx` | Not started | |
| P05-S2 | Sec 05 P05 S2 | Store Tabs Bar (All Items, New Drops, Sale, About Brand, Store Reviews) | `client/src/components/vendor-store/StoreTabs.tsx` | Not started | |
| P05-S3 | Sec 05 P05 S3 | Store-scoped Faceted Filter & Product Grid | `client/src/components/vendor-store/StoreCatalog.tsx` | Not started | |
| P05-S4 | Sec 05 P05 S4 | Brand Story, Sizing Notes & Return Policy panel | `client/src/components/vendor-store/StoreAbout.tsx` | Not started | |
| P06 | Sec 03, 05 | Shopping Cart (`/cart` + Slide Drawer) | `client/src/app/cart/page.tsx`, `client/src/components/cart/CartDrawer.tsx` | Not started | |
| P06-S1 | Sec 05 P06 S1 | Free-Shipping Threshold Progress Bar | `client/src/components/cart/FreeShippingBar.tsx` | Not started | |
| P06-S2 | Sec 05 P06 S2 | Vendor-Grouped Cart Table (grouped by seller; thumbnail, title, Color/Size variant badge with inline quick-edit, unit price, stock-capped qty stepper, Save for Later, Remove) | `client/src/components/cart/VendorCartGroup.tsx` | Not started | |
| P06-S3 | Sec 05 P06 S3 | Coupon / Voucher Code applicator + Estimated Delivery Calculator | `client/src/components/cart/CartPromoAndEstimate.tsx` | Not started | |
| P06-S4 | Sec 05 P06 S4 | Sticky Order Summary Card (Subtotal, Promo Savings, Estimated Shipping, Proceed to Checkout CTA, Payment Trust Icons) | `client/src/components/cart/CartSummary.tsx` | Not started | |
| P07 | Sec 03, 05 | Checkout Flow (`/checkout`) | `client/src/app/checkout/page.tsx` | Not started | |
| P07-S1 | Sec 05 P07 S1 | Clean Progress Stepper (Information -> Shipping -> Payment -> Confirm) | `client/src/components/checkout/CheckoutStepper.tsx` | Not started | |
| P07-S2 | Sec 05 P07 S2 | Contact & Shipping Address Panel (Saved address cards for logged-in users or Guest checkout email/phone + validated full address fields) | `client/src/components/checkout/AddressStep.tsx` | Not started | |
| P07-S3 | Sec 05 P07 S3 | Delivery Tier Selector (Standard / Express / Pickup, displaying vendor split dispatch notice if multi-seller cart) | `client/src/components/checkout/ShippingStep.tsx` | Not started | |
| P07-S4 | Sec 05 P07 S4 | Multi-Gateway Payment Selector (Stripe Cards/Apple/Google, SSLCommerz, bKash, Nagad, PayPal, COD with Phone OTP check) | `client/src/components/checkout/PaymentStep.tsx` | Not started | |
| P07-S5 | Sec 05 P07 S5 | Sticky Collapsible Order Summary + Coupon input + Complete Purchase CTA | `client/src/components/checkout/CheckoutSummary.tsx` | Not started | |
| P08 | Sec 03, 05 | Order Success (`/checkout/success`) | `client/src/app/checkout/success/page.tsx` | Not started | |
| P08-S1 | Sec 05 P08 S1 | Order Confirmed Hero (Order ID, timestamp, email receipt confirmation) | `client/src/app/checkout/success/page.tsx` | Not started | |
| P08-S2 | Sec 05 P08 S2 | Multi-Vendor Sub-Order Summary Cards + Delivery ETA | `client/src/app/checkout/success/page.tsx` | Not started | |
| P08-S3 | Sec 05 P08 S3 | Action Strip (Track Order, Download PDF Invoice, Continue Shopping) | `client/src/app/checkout/success/page.tsx` | Not started | |
| P09 | Sec 03, 05 | Live Order Tracking (`/track-order`) | `client/src/app/track-order/page.tsx` | Not started | |
| P09-S1 | Sec 05 P09 | Order ID + Email/Phone Lookup Form | `client/src/app/track-order/page.tsx` | Not started | |
| P09-S2 | Sec 05 P09 | Live 5-Stage Visual Timeline (Placed -> Packed -> Shipped -> Out for Delivery -> Delivered) + Courier link | `client/src/components/orders/OrderTimeline.tsx` | Not started | |
| P10 | Sec 03, 05 | Editorial Info & Policies (`/about`, `/faq`, `/contact`, `/policies/returns`, `/policies/privacy`, `/policies/terms`) | `client/src/app/about/page.tsx`, `client/src/app/faq/page.tsx`, `client/src/app/contact/page.tsx`, `client/src/app/policies/[slug]/page.tsx` | Not started | |

---

## 3. Auth, Onboarding & Logout Lifecycle (P11 - P16)

| ID | Spec Reference | Requirement | Implementing File(s) | Status | Notes |
|---|---|---|---|---|---|
| P11 | Sec 06 P11 | Login (`/login`): 2-Col Editorial Split (fashion campaign photo + Email/Phone + Password with eye toggle, Remember Me, Google OAuth, Forgot Password link, Register/Vendor Signup switch); HttpOnly JWT cookies; triggers Guest Cart -> DB Cart merge (`POST /cart/sync`); redirects by RBAC role | `client/src/app/login/page.tsx`, `server/src/auth/auth.controller.ts` | Done | Prompt overrides Supabase Auth with NestJS JWT + Passport Google OAuth |
| P12 | Sec 06 P12 | Customer Register (`/register`): 2-Col Split (Full Name, Email, Phone, Password + live strength meter, Confirm Password, Marketing opt-in, Terms acceptance, Google signup); Zod validation; rate limiting; creates `customer` user; sends verification OTP | `client/src/app/register/page.tsx`, `server/src/auth/auth.service.ts` | Done | |
| P13 | Sec 06 P13 | Vendor Registration (`/vendor/register`): 3-Step Wizard: Step 1 (Owner Name, Email, Phone, Password); Step 2 (Store Name + real-time `/stores/[slug]` availability check, Apparel Niche, Business Address); Step 3 (Trade License/NID upload to private Supabase bucket, Bank/MFS payout details, Commission Terms consent) -> Under Review screen; creates pending vendor row; notifies admin | `client/src/app/vendor/register/page.tsx`, `server/src/vendors/vendors.controller.ts` | Done | |
| P14 | Sec 06 P14 | OTP / Email Verify (`/verify-email`): Minimal centered card with masked email/phone, 6 auto-advancing OTP digit boxes, 60-second resend timer, instant redirect on success; server-side hashed OTP check, 10-min expiry, attempt limit | `client/src/app/verify-email/page.tsx`, `server/src/auth/otp.service.ts` | Done | |
| P15 | Sec 06 P15 | Forgot Password (`/forgot-password`): Centered card, Email input, Send Reset Link CTA, non-enumerating confirmation; max 3 requests/15 min; single-use hashed token via Resend | `client/src/app/forgot-password/page.tsx`, `server/src/auth/auth.service.ts` | Done | |
| P16 | Sec 06 P16 | Reset Password (`/reset-password`) + Global Logout: New Password + strength indicator + Confirm + Update & Sign In CTA; revokes all prior refresh tokens; Global Logout accessible in Header User Dropdown, Account Sidebar, Vendor Sidebar, Admin Sidebar; clears cookies + Zustand user cache, keeps guest UI prefs, redirects to `/login` with `Cache-Control: no-store` | `client/src/app/reset-password/page.tsx`, `client/src/components/layout/LogoutButton.tsx`, `server/src/auth/auth.controller.ts` | Done | |

---

## 4. Customer Account Portal (P17 - P23)

| ID | Spec Reference | Requirement | Implementing File(s) | Status | Notes |
|---|---|---|---|---|---|
| P17 | Sec 07 P17 | Account Overview (`/account`): 2-col layout (Persistent Left Sidebar + mobile horizontal tabs); S1 Greeting + Membership Status & Profile Completion bar; S2 4 KPI Cards (Total Orders, Active Shipments, Saved Wishlist Count, Store Credit/Vouchers); S3 Default Shipping Address card + Recent 5 Orders snapshot with Track action | `client/src/app/account/layout.tsx`, `client/src/app/account/page.tsx` | Not started | |
| P18 | Sec 07 P18 | My Orders List (`/account/orders`): S1 Status Filter Tabs (All, Pending Payment, Processing, Shipped, Delivered, Cancelled/Returned) + Search by Order ID/Item; S2 Paginated Order Cards (Order ID, Date, Vendor badges, thumbnail stack, Total Paid, Status pill, View Details / Reorder); S3 Empty state with Explore New Arrivals CTA | `client/src/app/account/orders/page.tsx` | Not started | |
| P19 | Sec 07 P19 | Order Detail, Invoice & Returns (`/account/orders/[id]`): S1 Header (Order Number, Payment Method badge, Download PDF Tax Invoice CTA); S2 Vendor Sub-Order Tracking Cards (per-vendor visual timeline + Courier Tracking ID); S3 Itemized Garment Table + Payment Summary; S4 Return / Size-Exchange Request Drawer (within 14 days of delivery: Refund or Exchange Size, reason, photo upload) | `client/src/app/account/orders/[id]/page.tsx`, `server/src/orders/invoice.service.ts` | Not started | |
| P20 | Sec 07 P20 | Saved Wishlist (`/account/wishlist`): S1 Header count + Share Wishlist / Clear Out-of-Stock utilities; S2 Wishlist Grid with live stock status, price-drop alerts, inline Size selector pill, 1-click Move to Cart | `client/src/app/account/wishlist/page.tsx` | Not started | |
| P21 | Sec 07 P21 | Address Book (`/account/addresses`): S1 Top bar + Add New Address modal trigger; S2 Grid of Saved Address Cards (Label Home/Office, Recipient, Phone, City/Area, Street, Postal Code) with Default Shipping badge, Edit & Delete controls | `client/src/app/account/addresses/page.tsx` | Not started | |
| P22 | Sec 07 P22 | Profile & Security (`/account/profile`): S1 Avatar Uploader, Name, Email, Phone, Preferred Apparel Fit/Size profile; S2 Change Password + Connected Social Accounts + Active Sessions list; S3 Notification Preferences (Order SMS/Email, Back-in-Stock Alerts, Editorial Drops) + Account Deactivation | `client/src/app/account/profile/page.tsx` | Not started | |
| P23 | Sec 07 P23 | Support & Disputes (`/account/support`): S1 Filterable Ticket List (Open / Resolved) + Open New Ticket modal linked to Order ID; S2 Threaded Conversation View with image attachment support and Vendor/Admin responses | `client/src/app/account/support/page.tsx` | Not started | |

---

## 5. Multi-Vendor Seller Portal (P24 - P30)

| ID | Spec Reference | Requirement | Implementing File(s) | Status | Notes |
|---|---|---|---|---|---|
| P24 | Sec 08 P24 | Seller Overview (`/vendor/dashboard`): S1 4 KPI Cards (Gross Sales, Net Earnings after Commission, Orders to Fulfill, Low-Stock SKU Warnings); S2 Revenue & Order Volume Area Chart (7D/30D/90D/1Y); S3 Top-Selling Garments Table + Return Rate; S4 Urgent Action Queue (Unshipped Orders & Return/Exchange Requests) | `client/src/app/vendor/layout.tsx`, `client/src/app/vendor/dashboard/page.tsx` | Not started | |
| P25 | Sec 08 P25 | Vendor Catalog (`/vendor/products`): S1 Filter Bar (Search Title/SKU, Category, Status: Published/Draft/Pending Approval/Out of Stock) + Add Apparel Product CTA; S2 Bulk Action Strip (Publish, Unpublish, Update Stock, Export CSV); S3 Dense Product Table (Thumbnail, Title, Category, Base Price, Variant Stock Sum, Status badge, Quick Edit / Duplicate / Archive) | `client/src/app/vendor/products/page.tsx` | Not started | |
| P26 | Sec 08 P26 | Apparel & Variant Matrix Builder (`/vendor/products/new` & `/vendor/products/[id]`): S1 Basic Details; S2 Multi-Image Media Studio (up to 8 portrait photos, reorder primary/hover, map to Color Variants); S3 Fashion Attributes & Fit (Fabric, GSM Weight, Care Instructions, Fit Type, Size Chart Template); S4 Dynamic Color x Size Variant Matrix Generator (Colors with hex dots + Sizes XS-XXL -> editable rows with SKU, Price, Sale Price, Stock Qty, Weight); S5 SEO Meta Fields + Visibility Status | `client/src/app/vendor/products/new/page.tsx`, `client/src/app/vendor/products/[id]/page.tsx` | Not started | |
| P27 | Sec 08 P27 | Seller Orders & Fulfillment (`/vendor/orders`): S1 Sub-Order Status Tabs (New/Confirmed/Packing/Shipped/Delivered/Returns) + Date & Courier Filters; S2 Fulfillment Table; S3 Order Action Drawer (One-click Print Packing Slip & Shipping Label PDF, enter Courier Name + Tracking ID to mark Shipped, Return/Size-Exchange approvals) | `client/src/app/vendor/orders/page.tsx`, `server/src/orders/labels.service.ts` | Not started | |
| P28 | Sec 08 P28 | Earnings & Payouts (`/vendor/payouts`): S1 3 Balance Cards (Available for Payout, Pending Escrow, Total Withdrawn); S2 Request Payout Modal (Bank/MFS target, amount validation, OTP confirmation); S3 Commission Ledger & Payout History Table with CSV export | `client/src/app/vendor/payouts/page.tsx` | Not started | |
| P29 | Sec 08 P29 | Store Marketing (`/vendor/marketing`): S1 Store Coupon Manager (% or Flat, min spend, usage limit, expiry); S2 Platform Flash-Sale Nomination panel; S3 Customer Product Reviews Inbox with public Reply as Brand | `client/src/app/vendor/marketing/page.tsx` | Not started | |
| P30 | Sec 08 P30 | Store Settings (`/vendor/settings`): S1 Brand Identity (Logo, Banner, Bio, Instagram/Website); S2 Shipping Rules (Local vs Nationwide rates, free-shipping threshold, dispatch SLA days); S3 Bank/MFS Payout Credentials & Store Return Policy | `client/src/app/vendor/settings/page.tsx` | Not started | |

---

## 6. Super Admin Console (P31 - P34)

| ID | Spec Reference | Requirement | Implementing File(s) | Status | Notes |
|---|---|---|---|---|---|
| P31 | Sec 09 P31 | Admin Command Center (`/admin/dashboard`): S1 Executive KPI Strip (Total GMV, Platform Commission Revenue, Active Vendors, Active SKUs, Open Disputes); S2 GMV vs Commission Revenue Chart + Top Performing Vendor Leaderboard; S3 Action Required Queue (Pending Vendor KYC, Flagged Products, Pending Payout Releases) | `client/src/app/admin/layout.tsx`, `client/src/app/admin/dashboard/page.tsx` | Not started | |
| P32 | Sec 09 P32 | Vendor & Payout Control (`/admin/vendors`): S1 Vendor Applications Queue (Inspect KYC/Trade License via signed URLs -> Approve, Request Info, Reject); S2 Active Sellers Directory with Custom Commission Rate % Override & Suspend toggle; S3 Vendor Payout Withdrawal Approval Queue (Verify settled escrow -> Mark Paid with bank/tx ref) | `client/src/app/admin/vendors/page.tsx` | Not started | |
| P33 | Sec 09 P33 | Catalog, Banners & Campaigns (`/admin/catalog`): S1 Hierarchical Category Tree Manager; S2 Global Fashion Attribute & Size Chart Manager (Standard Size Templates, Fabric Tags, Color Swatch Registry); S3 Product Moderation Queue (Approve/Reject listings); S4 Homepage CMS & Flash Sale Scheduler (Hero Slides, Side Promos, Lookbook Banners, Flash Deal countdowns) | `client/src/app/admin/catalog/page.tsx` | Not started | |
| P34 | Sec 09 P34 | Global Orders, Gateways & Settings (`/admin/operations`): S1 Cross-Vendor Master Order Inspector & Manual Status Intervention; S2 Return/Refund Dispute Resolution Panel (review evidence -> issue gateway refund or release escrow); S3 Payment Gateway & Shipping Config (Toggle Stripe, SSLCommerz, bKash, Nagad, PayPal, COD limits; courier partners & VAT/Tax); S4 Platform Security & Immutable Admin Audit Log | `client/src/app/admin/operations/page.tsx` | Not started | |

---

## 7. Database Schema & Business Rules (Spec Sec 10, 11, 12)

| ID | Spec Reference | Requirement | Implementing File(s) | Status | Notes |
|---|---|---|---|---|---|
| DB-01 | Sec 12 | `users` (replacing `profiles`), `oauth_accounts`, `refresh_tokens`, `otp_codes`, `password_reset_tokens` with Decimal/enum/indexes | `server/prisma/schema.prisma` | Done | Prompt overrides Supabase Auth |
| DB-02 | Sec 12 | `vendors` table (id, owner_id, store_name, slug unique, logo_url, banner_url, bio, commission_pct, kyc_docs, payout_info, status enum) | `server/prisma/schema.prisma` | Done | |
| DB-03 | Sec 12 | `categories` table (id, parent_id self-FK, name, slug, image_url, sort_order, is_active) | `server/prisma/schema.prisma` | Done | |
| DB-04 | Sec 12 | `products`, `product_variants` (CHECK stock_qty >= 0 AND reserved_qty >= 0, Decimal(12,2)), `product_images`, `size_charts` | `server/prisma/schema.prisma`, `server/prisma/sql/constraints_and_rls.sql` | Done | |
| DB-05 | Sec 12 | `carts` / `cart_items`, `wishlists`, `addresses` | `server/prisma/schema.prisma` | Done | |
| DB-06 | Sec 12 | `orders`, `vendor_sub_orders`, `order_items` with Decimal(12,2) and status enums | `server/prisma/schema.prisma` | Done | |
| DB-07 | Sec 12 | `payments` (unique `gateway_tx_id`), `vendor_payouts` | `server/prisma/schema.prisma` | Done | |
| DB-08 | Sec 12 | `returns_exchanges` (return \| size_exchange, target_variant_id, photo_urls, status) | `server/prisma/schema.prisma` | Done | |
| DB-09 | Sec 12 | `coupons`, `reviews` (rating, fit_feedback, photos, vendor_reply), `campaigns`, `support_tickets`, `support_messages`, `audit_logs` | `server/prisma/schema.prisma` | Done | |
| DB-10 | Prompt + Sec 12 | Deny-all RLS enabled on all tables via raw SQL migration | `server/prisma/sql/constraints_and_rls.sql` | Done | Apply via `psql` or Supabase SQL editor after `prisma migrate deploy` |
| DB-11 | Prompt | Realistic `prisma/seed.ts`: admin, 3 approved vendors, categories, 30+ products with color x size variants, images, reviews, coupons, campaigns, flash sales, orders in all statuses, payouts, returns, tickets | `server/prisma/seed.ts` | Done | |
| BR-01 | Sec 12 | Atomic 15-min stock reservation (`SELECT ... FOR UPDATE` inside `prisma.$transaction`), commit on payment, scheduled expiry release | `server/src/checkout/stock-reservation.service.ts` | Not started | |
| BR-02 | Sec 10 | Multi-vendor split checkout: single buyer payment -> automatic `vendor_sub_orders` + commission (10% default or vendor override) + escrow hold (delivered + 7-day return window) | `server/src/checkout/checkout.service.ts`, `server/src/payouts/escrow.service.ts` | Not started | |
| BR-03 | Sec 09, 10 | 14-day size exchange & return window validation + target SKU stock check | `server/src/returns/returns.service.ts` | Not started | |
| BR-04 | Sec 10 | Payment gateways in sandbox mode behind common interface: Stripe, SSLCommerz, bKash, Nagad, PayPal (toggle), COD (max cap, optional fee, optional phone OTP) | `server/src/payments/` | Not started | |
| BR-05 | Sec 11 | Signed, idempotent webhooks (`gateway_tx_id` unique) + secondary gateway verification + amount/currency check | `server/src/payments/webhooks.controller.ts` | Not started | |
| BR-06 | Sec 06 | OTP rules (6 digits, hashed, 10-min expiry, 60s resend cooldown, attempt limit) & forgot-password rate limit (max 3/15min) | `server/src/auth/otp.service.ts`, `server/src/auth/auth.controller.ts` | Not started | |

---

## 8. Core API Endpoints, Security, SEO & QA Gate (Spec Sec 11, 13, 15)

| ID | Spec Reference | Requirement | Implementing File(s) | Status | Notes |
|---|---|---|---|---|---|
| API-01 | Sec 11.1 | `GET /api/products/search` (typo-tolerant full-text search + facet counts) | `server/src/search/search.controller.ts` | Not started | |
| API-02 | Sec 11.1 | `POST /api/cart/sync` (JWT, merge guest cart + re-verify price & stock) | `server/src/cart/cart.controller.ts` | Not started | |
| API-03 | Sec 11.1 | `POST /api/checkout/create-session` (JWT/Guest, validate, 15-min lock, initiate gateway) | `server/src/checkout/checkout.controller.ts` | Not started | |
| API-04 | Sec 11.1 | `POST /api/webhooks/[gateway]` (Signed, idempotent, split sub-orders, email) | `server/src/payments/webhooks.controller.ts` | Not started | |
| API-05 | Sec 11.1 | `POST/PATCH /api/vendor/products/*` (Vendor ownership + Color x Size matrix transaction) | `server/src/vendors/vendor-products.controller.ts` | Not started | |
| API-06 | Sec 11.1 | `POST /api/vendor/orders/[id]/ship` (Courier + tracking ID + customer email) | `server/src/vendors/vendor-orders.controller.ts` | Not started | |
| API-07 | Sec 11.1 | `POST /api/orders/[id]/return` (14-day window, photo proof, alert vendor & admin) | `server/src/returns/returns.controller.ts` | Not started | |
| API-08 | Sec 11.1 | `POST/PATCH /api/admin/vendors|payouts` (Admin RBAC + audit log) | `server/src/admin/admin.controller.ts` | Not started | |
| SEC-01 | Sec 13.1 | Helmet, strict CORS (client origin, credentials), CSRF protection, JWT HttpOnly cookies, Refresh rotation + reuse detection | `server/src/main.ts`, `server/src/auth/` | Done | |
| SEC-02 | Sec 13.1 | Next.js middleware (`jose`) protecting `/account/*`, `/vendor/*`, `/admin/*` + backend `JwtAuthGuard` & `RolesGuard` | `client/src/middleware.ts`, `server/src/auth/guards/` | Done | |
| SEO-01 | Sec 13.1 | SSR/ISR on Collection, PDP, Vendor Storefront with OpenGraph, canonical URLs, XML sitemap (`/sitemap.xml`), JSON-LD Product Schema | `client/src/app/sitemap.ts`, `client/src/app/product/[slug]/page.tsx` | Not started | |
| PERF-01 | Sec 13.1 | `next/image` WebP/AVIF, LCP < 2.0s, CLS < 0.05, Lighthouse Perf >= 90 & SEO >= 95 | `client/` | Not started | |
| RESP-01 | Sec 13.2 | Responsive breakpoints: Desktop (>=1280px), Tablet (768-1279px), Mobile (375-767px) with sticky mobile PDP Add-to-Cart bar | `client/` | Not started | |
| QA-01 | Sec 15.1 | 34-page completeness: all P01-P34 routed, live DB, zero stubs/dead links | Verified in Final Audit | Not started | |
| QA-02 | Sec 15.1 | Jest tests: token rotation, reuse detection, role guards, concurrent last-unit purchase, duplicate webhook, cross-vendor denial, commission/escrow math | `server/test/` | Not started | |
| QA-03 | Sec 15.2 | Playwright E2E: Registration, Login, Search/Filter, Add-to-Cart, Multi-Vendor Checkout, Sub-Order Fulfillment, Return Request, Logout | `client/e2e/` | Not started | |
| QA-04 | Sec 15.2 | Lighthouse >= 90 Performance, >= 95 SEO, zero console or TypeScript errors | Verified in Final Audit | Not started | |
