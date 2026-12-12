# NOKSHARA — MOTION SYSTEM SPECIFICATION

## 1. Root-Cause Note (Removed Expand Transition Bug)
- **Root Cause**: The previous `ExpandTransitionProvider` held `active` React state in a context subscribed to by every card (`ExpandLink`); clicking one card updated the shared context and triggered re-renders across all cards on the page.
- **Resolution**: Deleted `ExpandTransition.tsx` and replaced it with event-driven `CurtainTransition.tsx`, where `CurtainLink` holds zero shared React state and never re-renders sibling cards when clicked.

## 2. Central Motion Tokens ([motion.ts](file:///d:/creatibuz%20studio/Rosher/client/src/lib/motion.ts))
- **Easings**: `EASE_OUT_EXPO` `[0.16, 1, 0.3, 1]`, `EASE_IN_OUT` `[0.65, 0, 0.35, 1]`, `CURTAIN_EASE` `[0.76, 0, 0.24, 1]`, `SOFT_SPRING` (`stiffness: 320, damping: 28`)
- **Durations**: `micro` `150ms`, `ui` `300ms`, `section` `600ms`, `hero` `950ms`, curtain enter `350ms` / exit `450ms`
- **Staggers**: `list` `40ms`, `lines` `80ms`
- **Shared Observer**: Single `IntersectionObserver` registry (`useSharedInView`) with once-only reveals on unclipped outer wrappers.

## 3. 11-Type Motion Catalog ([MotionPrimitives.tsx](file:///d:/creatibuz%20studio/Rosher/client/src/components/motion/MotionPrimitives.tsx))
1. `LineReveal`: headline words/lines rise from behind an overflow mask (`80ms` stagger).
2. `ClipUp`: `clip-path: inset(100% 0 0 0)` -> `inset(0)` rising from bottom.
3. `ClipSide`: `clip-path: inset(0 100% 0 0)` -> `inset(0)` sweeping from left.
4. `ScaleSettle`: image/container scales from `1.15` to `1` while fading in.
5. `FadeRise`: `30px` upward translate with opacity fade.
6. `SlideFromLeft` / `SlideFromRight`: opposing horizontal entrances.
7. `StepStagger`: diagonal staircase stagger `(row + col) * 45ms`.
8. `RotateIn`: `-3.5deg` tilt settling to `0deg`.
9. `CounterRoll` (`CountUp`): numbers roll/count up once in view.
10. `DrawLine`: `scaleX: 0 -> 1` left-to-right hairline divider/underline draw.
11. `MaskWipe`: `#1B3B2B` / `#C84B31` color block wipes across headings to reveal content.

## 4. Route Curtain ([CurtainTransition.tsx](file:///d:/creatibuz%20studio/Rosher/client/src/components/motion/CurtainTransition.tsx))
- `CurtainOverlay` + `CurtainLink`: Slides up from bottom in `350ms` covering the viewport, displays destination title in `Instrument Serif` via line mask, runs `router.push` natively in parallel, then exits upward in `450ms` (reverses downward on browser Back). Prefetches on hover (desktop) and viewport entry (touch). `150ms` cross-fade on `prefers-reduced-motion`. Dashboards use `150ms` fade.

## 5. Per-Section Assignment Table
| Page / Section | Reveal / Motion Assigned | Hover / Interactive Behavior |
|---|---|---|
| Home Sec 01–02 (Hero & Promos) | `LineReveal` (headline), `FadeRise` (copy), `ParallaxFrame` (hero), `ClipUp` (promos) | `MagneticButton` CTA, promo zoom + arrow nudge |
| Home Sec 04 (Category Grid) | `DrawLine` + `SlideFromLeft`/`SlideFromRight` header; varied `ClipUp`, `ScaleSettle`, `ClipSide`, `RotateIn` cards | Image zoom + number badge shift + diagonal arrow + underline draw |
| Home Sec 05 (Flash Deals) | `MaskWipe` (`#C84B31`) header + `StepStagger` cards | `ProductCard` cross-fade + Quick Size Add bar |
| Home Sec 06 (New Arrivals) | `SlideFromLeft` header + alternating `ClipUp` / `FadeRise` cards | `ProductCard` cross-fade + wishlist spring |
| Home Sec 07 (Lookbook Spread) | `ClipSide` + `ParallaxFrame` image, `SlideFromRight` copy | Slow image pan + `MagneticButton` CTA |
| Home Sec 08 (Best Sellers) | `FadeRise` header + `StepStagger` cards | `ProductCard` cross-fade + Quick Size Add |
| Home Sec 09 (Featured Ateliers) | `Marquee` + `MaskWipe` (`#1B3B2B`) header + `RotateIn` / `ClipUp` / `ScaleSettle` cards | Cover slow pan + title lift + arrow nudge |
| Home Sec 10 (Footer) | `FadeRise` on oversized `NOKSHARA` wordmark | Link color transitions |
| Shop / Collections (`P02`) | `ClipUp` (collection hero), `FadeRise` + `DrawLine` header, `StepStagger` grid | Animated filter chips + `ProductCard` hovers |
| PDP (`P03`) | `ClipUp` (primary plate), `FadeRise` (secondary plates), `SlideFromRight` (buy dossier), `StepStagger` (pairings) | Zoom on hover, size-missing shake, `FlyToBagOverlay`, animated `Accordion` & fit bars |
| Vendor Directory & Store (`P04`–`P05`) | Alternating `SlideFromLeft` / `SlideFromRight` rows; `ClipSide` cover + `FadeRise` + `CounterRoll` | Cover pan + title lift |
| Auth (`P11`–`P16`) | `ScaleSettle` campaign photo + `FadeRise` form + `DrawLine` header | Focus transitions + button feedback |
| Checkout Success (`P08`) | SVG checkmark stroke `pathLength` draw-in + staggered summary cards | Button press feedback |
| Portals (`P17`–`P34`) | `150ms` route fade, `CounterRoll` KPIs, `ChartWrapper` `scaleY` draw-in, `Tabs` `layoutId` | `ToastBanner` slide in/out |
