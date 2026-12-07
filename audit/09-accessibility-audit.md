# 09 — Accessibility Audit (WCAG 2.2 AA)

Audited across **all 20 routes** using **axe-core `4.14.1`** (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`, `best-practice`), **Lighthouse `13.7.0`** Accessibility audits, keyboard navigation tests, and visual screenshot inspection.

- **Raw Report**: `audit/reports/accessibility/axe-summary.json`
- **Total axe-core Violations**: **14 rule violations across 8 routes** (12 routes had **0 violations**!)

---

## Confirmed Accessibility Defects (Mapped to Source Files)

### 1. P0 — Serious WCAG 1.4.3 `color-contrast` on Homepage Trust Strip (26 nodes on `/`)
- **Affected Route**: `/` (caused Lighthouse Mobile Accessibility to drop from `100` → **`96`**)
- **Source**: `src/styles/expertise.css:180-190`
- **Root Cause**: `@supports (animation-timeline: view())` animates `.expertise-trust li` from `opacity: .35`, blending foreground `#172432` against `#f6f5ef` to `#a8acad` (**`2.09:1`**) and muted `#46576a` to `#b8bec0` (**`1.72:1`**) — far below the WCAG AA `4.5:1` threshold.
- **Fix**: Remove `opacity: .35` from `@keyframes expertise-rise`; animate `translate` only (`opacity: 1` always).

### 2. P0 — Serious WCAG 1.4.3 `color-contrast` on Blog Author Box (3 nodes × 3 blog posts)
- **Affected Routes**: `/blogs/website-migration-checklist`, `/blogs/organic-search-enquiries`, `/blogs/plan-before-buying-more-ads` (caused Lighthouse A11y **`96` mobile / `95` desktop**)
- **Source**: `src/hooks/usePortfolioTextReveal.ts:35` + `src/styles/portfolio.css:176-179`
- **Root Cause**: `[data-text-reveal="pending"]` holds below-the-fold text at `opacity: .46`, dropping `<aside class="blog-author">` text contrast to **`2.05:1`** and author link to **`2.74:1`**.
- **Fix**: Keep text at `opacity: 1` (animate subtle `translateY(10px) → 0` only) or restrict reveal transitions to non-text wrappers that complete before intersection thresholds.

### 3. P1 — Serious WCAG 2.5.3 `label-content-name-mismatch` on Case & Blog Cards (11 nodes across 8 routes)
- **Affected Routes**: `/`, `/blogs`, `/blogs/category/*` (3 routes), `/blogs/:slug` (3 routes)
- **Source**: `src/pages/HomePage.tsx:57` (`<a class="selected-case" aria-labelledby="case-name-...">`) and `src/components/ui/InsightCard.tsx:9` (`<a aria-labelledby="blog-card-...">`)
- **Root Cause**: Using `aria-labelledby` pointing only to the `<h3>` strips the visible category/description text inside the `<a>` from its accessible name, breaking voice-control navigation ("Click Organic search...").
- **Fix**: Remove `aria-labelledby` from the wrapping `<a>`, OR place the `<a>` directly inside the `<h3>` and stretch its click area with `a::after { content: ''; position: absolute; inset: 0; }` on a `position: relative` card.

### 4. P1 — Moderate ARIA `landmark-unique` on Dual CTA Pages (2 routes)
- **Affected Routes**: `/work`, `/services`
- **Source**: `src/components/ui/PageCta.tsx:24` (`<section aria-label="Call to action">`)
- **Root Cause**: Both routes render two `<PageCta />` sections with the identical static `aria-label="Call to action"`.
- **Fix**: Generate a unique heading ID via `useId()` inside `PageCta.tsx` and use `aria-labelledby={headingId}` instead of a hardcoded `aria-label`.

### 5. P1 — Focus & Visual Leak on `Skip to content` Link
- **Affected Routes**: All routes when scrolled
- **Source**: `src/styles/editorial.css:113-125`
- **Root Cause**: `.editorial-skip` uses `transform: translateY(-150%)` inside a sticky `<header>`, allowing the dark pill to peek above the header on scrolled viewports.
- **Fix**: Use standard visually-hidden clipping (`.editorial-skip:not(:focus)` with `clip-path: inset(50%); width: 1px; height: 1px; overflow: hidden;`).

### 6. P2 — WCAG 2.2.2 Pause, Stop, Hide on Company Logo Marquee
- **Affected Routes**: `/`, `/work`
- **Source**: `src/components/home/BrandShowcase.tsx` + `src/styles/home-showcase.css:18-23`
- **Root Cause**: Infinite `26s` horizontal animation has no user pause control (though `prefers-reduced-motion` is respected).
- **Fix**: Add a minimal unobtrusive pause/play control (consistent with `CapabilityOrbit` and `StrategicAscent`) and pause on `:focus-within`.

### 7. P1 — Modal Top-Layer Trap During `SplashIntro` & Desktop `inert` Expertise Cards
- **Source**: `src/components/home/SplashIntro.tsx:88`, `src/components/home/ExpertiseShowcase.tsx:128`
- **Root Cause**: `showModal()` locks out keyboard & screen-reader access for 3.45s on cold visit; `inert` hides 3 service cards from Tab order on desktop.

## Manual Verification Note
Automated tools (axe-core + Lighthouse) verify ~40–50% of WCAG 2.2 AA criteria. Keyboard navigation (`Escape` closes mobile menu), focus rings, form `<label for>` bindings, and semantic landmarks passed our Playwright tests, but a final manual NVDA/VoiceOver screen-reader walkthrough and 200% browser zoom verification should be run after implementing Phase 1 fixes.
