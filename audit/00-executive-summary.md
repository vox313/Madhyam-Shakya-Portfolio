# 00 — Executive Summary

**Portfolio Subject:** Madhyam Bimal Shakya (`Madhyam Shakya` — Digital Marketing Strategist, Nepal)  
**Audit Date:** December 6, 2026  
**Testing Environment:** Production static build (`dist/`) served over local HTTP/1.1 + gzip + clean URLs, Chrome `158.0.8127.108`, Lighthouse `13.7.0` (3 median runs per route across mobile & desktop), Playwright `1.65.2`, axe-core `4.14.1`.  
**Scope:** Strictly read-only investigation, benchmarking, visual inspection, and recommendations. Zero production files were modified.

---

## Overall Verdict

The portfolio already has a **strong, distinctive editorial brand foundation** (*"Strategy before spend."*, warm paper `#f6f5ef`, deep navy `#122337`, Sora + Georgia italic display typography, genuine build-time SSR prerendering across 20 routes, `100/100` Best Practices, `100/100` SEO, and `0px` horizontal overflow across 53 responsive viewport checks).

However, **five specific, high-impact engineering flaws** are directly responsible for the weak mobile performance score, the `96` Accessibility score, the `2/4` Agentic Browsing score observed in Chrome DevTools, and real functional/UX defects:

### The 5 Highest-Impact Findings

1. **P0/P1 — `SplashIntro` (`src/components/home/SplashIntro.tsx`) tanks mobile Performance (`77` local prod / `34` throttled cold load), blocks AI Agents on cold loads, and adds `1,035ms` Mobile TBT & `5.3s` Main Thread work**
   - On every first-visit session, `<dialog class="site-intro">` calls `showModal()` immediately after hydration, placing the entire page in top-layer `inert` state for **~3.45 seconds** while firing 22 React re-renders (`setLetters`), 22 Web Audio buffer allocations, and forced synchronous `getBoundingClientRect()` layout reads (`34.9ms` reflow + `818ms` long task in `react-vendor`).
   - Removing or replacing the modal blocking splash with a non-blocking, zero-layout-cost subtle entrance immediately unlocks **95+ Mobile Performance**, cuts Homepage Mobile TBT from `1,035ms` → `<150ms`, and fixes Agentic Task #1.

2. **P0 — Functional Bug: Contact Form `?service=...` Prefill Fails on Direct SSR Hydration (`src/pages/ContactPage.tsx:26-29`)**
   - Clicking **Inquire** on `/services` (e.g. `/contact?service=Search%20Engine%20Optimisation%20(SEO)`) loads the prerendered `<select>` with empty `value=""`. Because `useState(initialService)` does not resync on hydration/search-param updates, the dropdown stays stuck on *"Select a service..."* and blocks submission with native validation (`qa-report.json`: FAIL).

3. **P0/P1 — Scroll-Driven Opacity Animations Cause 29 Serious WCAG 2.2 AA Contrast Violations & Forced Layout Thrashing**
   - `.expertise-trust li` (`src/styles/expertise.css:189`) starts at `opacity: 0.35` via `animation-timeline: view()`, dropping effective contrast to **`1.72:1` – `2.09:1`** on mobile (`A11y = 96`).
   - `[data-text-reveal="pending"]` (`src/styles/portfolio.css:178` + `src/hooks/usePortfolioTextReveal.ts:34`) sets `opacity: 0.46`, dropping contrast on blog author boxes to **`2.05:1`** (`A11y = 96` on all 3 blog posts) AND causing `20.7ms` forced layout thrashing on mount via interleaved `getBoundingClientRect()` reads + `dataset` writes.

4. **P1 — Why Lighthouse Reported `Agentic Browsing 2/4` (vs. `2/2` on Proper 404 Hosting) + Inert Desktop Expertise Cards**
   - In Lighthouse 13.7.0, `agentic-browsing` checks 7 audits (`agent-accessibility-tree`, `cumulative-layout-shift`, `llms-txt`, `ard-schema`, and 3 WebMCP checks). When tested on `vite dev` or any SPA fallback returning `200 OK` HTML for `/llms.txt` and `/.well-known/ard.json`, both `llms-txt` and `ard-schema` **FAIL** (`2/4`). Serving a real Markdown `public/llms.txt` + ensuring true HTTP `404` for unknown `/.well-known/*` routes turns this into a genuine **`3/3` PASS**.
   - Additionally, on desktop (`≥960px`), 3 of 4 service cards in `ExpertiseShowcase.tsx:128` carry the HTML `inert` attribute until scrolled, causing simulated AI agents to fail discovering `/services/social-media-marketing` and `/services/performance-marketing` directly from the homepage (Agentic Tasks #4 & #5).

5. **P1 — Accessibility & Visual Polish Defects Caught by axe-core and Visual Inspection**
   - **WCAG 2.5.3 `label-content-name-mismatch`** (11 nodes across 8 routes): `aria-labelledby` on `<a class="selected-case">` (`HomePage.tsx:57`) and `<a aria-labelledby="blog-card-...">` (`InsightCard.tsx:9`) excludes visible eyebrow/description text from the link's accessible name.
   - **Duplicate ARIA Landmark Labels (`landmark-unique`)**: `/work` and `/services` render two `<PageCta>` sections both labeled `aria-label="Call to action"`.
   - **Visual defects spotted in screenshots**: (a) `.editorial-skip` peeks out at top-left on scrolled screenshots (`home-selected-work.png`, `contact-form-prepared.png`); (b) Expertise card 03 bleeds through behind active card 02 (`home-expertise-stage1.png`); (c) Selected Work monograms (`TFN`, `NVI`, `TBC`) display a dashed wireframe border (`data-placeholder="true"`); (d) Blog featured card `<h2>` lost bold Sora weight (`font-weight: 400`) after moving from `.portfolio-page` to `.interior-page`.

---

## Key Answers Summary

| Question | Evidence-Backed Answer |
|---|---|
| **What is working well?** | Hero identity & portrait composition, unified interior page headers, clean build-time SSR prerendering, `0px` mobile overflow across all 7 viewports, `100` SEO & `100` Best Practices, interior pages scoring `95–100` Mobile Performance (`100` Desktop). |
| **What is NOT working?** | Homepage blocking `SplashIntro` modal, `/contact?service=` hydration prefill bug, opacity-induced WCAG contrast failures, `label-content-name-mismatch` on cards, Expertise deck `inert` + card ghosting, `llms.txt` missing, and `.editorial-skip` visual leak. |
| **Which sections should stay unchanged?** | Hero layout & positioning (*Strategy before spend.*), Strategic Ascent visual concept (optimize JS/SVG underneath), Footer illustration & contact hierarchy, Contact page 2-column form layout, About page timeline & skill bars. |
| **Which sections need refinement/redesign?** | `SplashIntro` (remove modal blocker), `ExpertiseShowcase` (fix card ghosting, shorten 2,000px runway, remove `inert` trap), `Selected Work` monograms (remove dashed placeholder border, richer case cards), `Companies` marquee (add subtle reduced-motion/WCAG pause control), `BlogsPage` featured `<h2>` typography. |
| **What should be implemented FIRST?** | **Phase 1 (Quick High-Impact Fixes, ~1 day)**: Fix `/contact?service=` prefill, fix `SplashIntro` blocking, fix `usePortfolioTextReveal` + `.expertise-trust` opacity contrast, fix `label-content-name-mismatch` & `landmark-unique`, fix `.editorial-skip` & blog `<h2>` weight, add `public/llms.txt`. Expected jump: Mobile Homepage Perf `77 → 95+`, A11y `96 → 100`, Agentic `2/4 → 3/3`. |
