# 11 — Reproducible Bug Report

Every bug below was reproduced live in Chrome `158` via Playwright / Lighthouse / axe-core against the production `dist/` build.

---

### BUG-01 [P0 — Functional] Contact Form `?service=` Query Parameter Fails to Prefill Dropdown After SSR Hydration
- **Affected Route**: `/contact?service=Search%20Engine%20Optimisation%20(SEO)` (and every **Inquire** link from `/services` & `/services/:slug`)
- **Source**: `src/pages/ContactPage.tsx:26-29`
- **Evidence**: `audit/screenshots/interactions/contact-form-prepared.png`, `audit/reports/browser-tests/qa-report.json:527-535`
- **Repro Steps**:
  1. Open `/contact?service=Search%20Engine%20Optimisation%20(SEO)` directly (or reload after navigating from `/services`).
  2. Observe the **Interested Service** `<select>` field.
  3. Fill all other fields and click **Prepare & send brief**.
- **Expected**: Dropdown is preselected to `"Search Engine Optimisation (SEO)"` and submitting displays the prepared brief box.
- **Actual**: Dropdown stays at `"Select a service..."` (`value=""`) because static prerendered HTML rendered `value=""` and React hydration does not resync `<select>` from `searchParams` via `useEffect`, triggering native validation error `"Please select an item in the list."` and blocking submission!
- **Fix**: Add `useEffect(() => { const q = searchParams.get('service'); if (q && INTERESTED_SERVICES.includes(q as never)) setService(q); }, [searchParams]);`.

### BUG-02 [P0 — Performance / Agentic] `SplashIntro` Modal Blocks Page for 3.45s, Triggers `818ms` Long Task & `34.9ms` Reflow
- **Affected Route**: `/` (first session load)
- **Source**: `src/components/home/SplashIntro.tsx:88-165`
- **Evidence**: `audit/reports/lighthouse/home-mobile.json` (`TBT: 1,035ms`, `Main Thread: 5,231ms`, `Perf: 77`), `audit/reports/browser-tests/agentic-tasks.json` (Task #1 FAIL), `audit/screenshots/interactions/splash-intro-typing.png`
- **Root Cause**: `overlay.showModal()` places the entire page in top-layer `inert` state on hydration, executes 22 rapid `setLetters()` React state updates + 22 Web Audio allocations, and performs synchronous `getBoundingClientRect()` docking reads.
- **Fix**: Remove blocking `<dialog>` splash (or replace with a non-blocking `500ms` CSS logo reveal that never obscures `<h1>` or the hero portrait).

### BUG-03 [P0 — Accessibility] Scroll-Driven Opacity Causes 29 Serious WCAG 2.2 AA Contrast Violations
- **Affected Routes**: `/` (26 nodes), `/blogs/website-migration-checklist` (3), `/blogs/organic-search-enquiries` (3), `/blogs/plan-before-buying-more-ads` (3)
- **Source**: `src/styles/expertise.css:189` (`opacity: .35`) and `src/styles/portfolio.css:178` (`opacity: .46`) + `src/hooks/usePortfolioTextReveal.ts:34-35`
- **Evidence**: `audit/reports/accessibility/axe-summary.json`, `audit/reports/lighthouse/home-mobile.json` (`A11y: 96`), `blog-migration-mobile.json` (`A11y: 96`)
- **Fix**: Remove opacity reductions from scroll-reveal keyframes (animate `translateY` only while preserving `opacity: 1`) and batch DOM reads before DOM writes in `usePortfolioTextReveal.ts` to eliminate the `20.7ms` forced reflow.

### BUG-04 [P1 — Accessibility] WCAG 2.5.3 `label-content-name-mismatch` on Case Study & Blog Card Links
- **Affected Routes**: `/`, `/blogs`, `/blogs/category/*`, `/blogs/:slug` (8 routes, 11 nodes)
- **Source**: `src/pages/HomePage.tsx:57`, `src/components/ui/InsightCard.tsx:9`
- **Evidence**: `audit/reports/accessibility/axe-summary.json`
- **Fix**: Remove `aria-labelledby` from wrapping `<a>` elements (or use stretched-link `<a>` inside `<h3>`).

### BUG-05 [P1 — Visual / Accessibility] `.editorial-skip` (`Skip to content`) Visually Leaks When Page Is Scrolled
- **Affected Routes**: All routes when scrolled
- **Source**: `src/styles/editorial.css:113-125`
- **Evidence**: `audit/screenshots/sections/home-selected-work.png` (top-left corner), `audit/screenshots/interactions/contact-form-prepared.png`
- **Fix**: Hide `.editorial-skip:not(:focus)` via `clip-path: inset(50%); width: 1px; height: 1px; overflow: hidden;`.

### BUG-06 [P1 — Visual / Agentic] Expertise Deck Card Ghosting + Desktop `inert` Trap
- **Affected Route**: `/` (desktop `≥ 960px`)
- **Source**: `src/components/home/ExpertiseShowcase.tsx:128`, `src/styles/expertise.css:150-159`
- **Evidence**: `audit/screenshots/sections/home-expertise-stage1.png`, `audit/reports/browser-tests/agentic-tasks.json` (Tasks #4 & #5 FAIL)
- **Fix**: Give cards opaque surfaces, remove `inert` on inactive service links (or transition to clean accessible tab deck without scroll hijacking).

### BUG-07 [P1 — Accessibility] Duplicate ARIA Landmark Label on Dual `<PageCta>` Pages
- **Affected Routes**: `/work`, `/services`
- **Source**: `src/components/ui/PageCta.tsx:24`
- **Evidence**: `audit/reports/accessibility/axe-summary.json` (`landmark-unique`)
- **Fix**: Replace static `aria-label="Call to action"` with `aria-labelledby={headingId}` using React `useId()`.

### BUG-08 [P2 — Visual] Featured Blog Card `<h2>` Missing Bold Display Typography
- **Affected Route**: `/blogs`
- **Source**: `src/styles/portfolio.css:43-44` vs `src/pages/BlogsPage.tsx:18`
- **Evidence**: `audit/screenshots/desktop/blogs-1440x900-fold.png`
- **Fix**: Add `.interior-page h2` to the display font/weight rule in `portfolio.css`.

### BUG-09 [P2 — Visual] Selected Work Monograms (`TFN`, `NVI`, `TBC`) Display Dashed Placeholder Border
- **Affected Route**: `/`
- **Source**: `src/styles/selected-work.css:44`, `src/components/ui/BrandLogo.tsx:20`
- **Evidence**: `audit/screenshots/sections/home-selected-work.png`
- **Fix**: Add a distinct `data-monogram="true"` style with a crisp solid border instead of dashed `data-placeholder="true"`.

### BUG-10 [P2 — Performance] Unconditional `window.scrollTo` on Initial Load Causes `16.5ms` Forced Reflow
- **Affected Routes**: All routes on cold load
- **Source**: `src/components/layout/ScrollToTop.tsx:20`
- **Evidence**: `audit/reports/lighthouse/home-mobile.json` (`forced-reflow-insight` `line 0, col 17776`)
- **Fix**: Only call `window.scrollTo` when `window.scrollY > 0`.

### Console & Network QA Note
- **Console Errors**: 3 expected browser `404 (Not Found)` network logs exclusively on the intentional `/nonexistent-audit-route-404` test route; **0 console errors, 0 uncaught JS errors, 0 failed asset requests, and 0 duplicate DOM IDs** across all 20 valid public routes.
