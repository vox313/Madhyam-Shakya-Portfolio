# 14 — Prioritised Implementation Roadmap

**All changes below are pending user approval.** None have been applied to production `src/` files yet.

---

## Phase 1 — P0 Critical Bugs, Performance & WCAG 2.2 AA Fixes (Highest ROI · ~3–4 hours · Low Risk)

| Item | Priority | Files Affected | Expected Measurable Impact |
|---|---|---|---|
| **1.1 Fix `/contact?service=` dropdown hydration prefill** | **P0** | `src/pages/ContactPage.tsx` | Fixes broken *Services → Inquire* conversion funnel (`qa-report` PASS). |
| **1.2 Remove blocking `SplashIntro` modal** (or replace with non-blocking `500ms` inline mark reveal) | **P0** | `src/components/home/SplashIntro.tsx`, `src/pages/HomePage.tsx` | Mobile `/` Perf **`77 → 95+`**, TBT **`1,035ms → <150ms`**, SI **`2,072ms → <1,200ms`**, fixes Agentic Task #1 & `34.9ms` reflow. |
| **1.3 Fix opacity contrast violations & layout thrashing** | **P0** | `src/styles/expertise.css`, `src/styles/portfolio.css`, `src/hooks/usePortfolioTextReveal.ts` | Eliminates all **29 WCAG `color-contrast` violations** (`A11y 96 → 100` on `/` & blog posts) and `20.7ms` forced reflow. |
| **1.4 Guard initial `ScrollToTop` reflow** | **P1** | `src/components/layout/ScrollToTop.tsx` | Eliminates `16.5ms` forced reflow on cold mount. |
| **1.5 Fix `label-content-name-mismatch` on case & blog cards** | **P1** | `src/pages/HomePage.tsx`, `src/components/ui/InsightCard.tsx` | Eliminates all **11 WCAG 2.5.3 violations** across 8 routes. |
| **1.6 Fix duplicate `<PageCta>` landmark labels & `.editorial-skip` visual leak** | **P1** | `src/components/ui/PageCta.tsx`, `src/styles/editorial.css` | Eliminates `landmark-unique` violations on `/work` & `/services` and fixes scrolled `Skip to content` bleed. |

---

## Phase 2 — Agentic Browsing & Asset/CSS Performance (~2–3 hours · Low Risk)

| Item | Priority | Files Affected | Expected Measurable Impact |
|---|---|---|---|
| **2.1 Add `public/llms.txt`** | **P1** | `public/llms.txt` | Upgrades Lighthouse Agentic Browsing to **`3/3` PASS** and provides clean Markdown site map for LLM agents. |
| **2.2 Fix `ExpertiseShowcase` card ghosting & desktop `inert` trap** | **P1** | `src/components/home/ExpertiseShowcase.tsx`, `src/styles/expertise.css` | Fixes Agentic Tasks #4 & #5, eliminates double-text ghosting, cuts homepage height by `~1,300px`. |
| **2.3 Prune dead CSS & unused `@gsap/react` dependency** | **P1** | `src/styles/index.css`, `src/styles/editorial.css`, `package.json` | Cuts render-blocking `index.css` by `~35–45%`, improving mobile FCP & LCP across all routes. |
| **2.4 Add `560w` responsive portrait + `fetchPriority="high"` on `/about`** | **P1** | `src/pages/AboutPage.tsx`, `src/assets/images/` | Cuts `/about` Mobile LCP from **`2,297ms → <1,500ms`** (`Perf 95 → 99+`). |
| **2.5 Defer `StrategicAscent` `measureRoute()` via `IntersectionObserver` & reduce cloud layers `6 → 2`** | **P2** | `src/components/home/StrategicAscent.tsx`, `src/styles/summit.css` | Removes offscreen mount SVG work and cuts GPU compositing memory. |

---

## Phase 3 — Visual Polish, Conversion & SEO Refinement (~2 hours · Low Risk)

| Item | Priority | Files Affected | Expected Measurable Impact |
|---|---|---|---|
| **3.1 Fix Blog featured `<h2>` font-weight** | **P2** | `src/styles/portfolio.css` | Restores crisp bold `Sora 650` display consistency on `/blogs`. |
| **3.2 Refine Selected Work monograms (`TFN`, `NVI`, `TBC`)** | **P2** | `src/components/ui/BrandLogo.tsx`, `src/styles/selected-work.css` | Replaces dashed wireframe border with intentional solid editorial monogram badge. |
| **3.3 Align Services 3-column `<h2>` heights & add differentiated `/book-audit` checklist** | **P2/P3** | `src/styles/pages.css`, `src/pages/ContactPage.tsx` | Cleaner desktop alignment on `/services` and clearer conversion offer on `/book-audit`. |
| **3.4 Add subtle WCAG 2.2.2 pause control to `CompanyMarquee`** | **P2** | `src/components/home/BrandShowcase.tsx`, `src/styles/home-showcase.css` | Full WCAG 2.2.2 compliance + reliable AI agent hover targeting. |
| **3.5 Tighten 2 case-study meta titles & configure `VITE_SITE_URL` + `VITE_WHATSAPP_URL` for launch** | **P2** | `src/data/seo.ts`, hosting env vars | Prevents SERP title truncation, unlocks `sitemap.xml` + canonicals, enables WhatsApp contact pathway (fixes Agentic Task #9). |

---

## Phase 4 — Regression Verification
Re-run `npm run lint`, `npm run build`, `npm run validate:seo`, `audit/tools/run-lighthouse.mjs`, and `audit/tools/run-playwright-audit.mjs` to verify every metric against `audit/15-acceptance-criteria.md`.
