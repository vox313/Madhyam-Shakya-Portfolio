# 04 — Section-by-Section & Page-by-Page Audit

Every page and homepage section audited against captured screenshots (`audit/screenshots/`), Lighthouse 13.7.0, axe-core 4.14.1, and Playwright QA.

---

## Page 1: Homepage (`/`)

### 1.1 Splash Intro (`SplashIntro.tsx`)
- **Screenshot**: `audit/screenshots/interactions/splash-intro-typing.png`
- **Purpose**: Brand entrance greeting (*"Welcome to my website."* + logo docking into navbar).
- **Assessment**: Visually clean minimal wash, but `"Welcome|"` appears off-center left while typing.
- **Critical Weaknesses**: Blocks LCP/Speed Index on cold loads (`3.45s` modal top-layer coverage), triggers `34.9ms` forced reflow + `818ms` long task (`TBT 1,035ms` mobile), blocks AI agents on cold visits (Agentic Task #1 FAIL), and browser autoplay blocks Web Audio on cold tabs anyway.
- **Recommendation (P0)**: Remove full-screen modal `<dialog>` blocking on initial load. Either eliminate the splash entirely or replace with a non-blocking `600ms` inline hero mark reveal that never covers `<h1>` or the hero portrait.
- **Complexity / Priority**: Low effort · **P0/P1** (Biggest single performance + agentic win).

### 1.2 Hero Section (`EditorialHero.tsx` + `CapabilityOrbit.tsx`)
- **Screenshots**: `desktop/home-1440x900-fold.png`, `mobile/home-390x844-fold.png`, `interactions/hero-ads-selected.png`
- **Purpose**: Communicate positioning (*Strategy before spend.*), identity, and 5 core disciplines.
- **Strengths**: Distinctive studio portrait with floating projection cards, strong editorial typography, high visual trust, interactive capability switcher with Pause button, clean mobile stacking (`390×844` fits headline, CTAs, portrait, and controls above the fold!).
- **Weaknesses**: Hero portrait `elementRenderDelay` is `295.8ms` due to render-blocking `index.css`. Minor copy drift: hero note says *"Work across Nepal and Australia"* while trust strip immediately below says *"Nepal, Australia, the UK, and Dubai"*.
- **Recommendation (P2)**: Keep approved visual design intact; inline critical hero CSS (or trim unused CSS) to cut render delay, and harmonize geographic copy (*"Nepal, Australia, UK & UAE"*).

### 1.3 Trust Strip (`.expertise-trust` in `ExpertiseShowcase.tsx`)
- **Screenshot**: Bottom of `mobile/home-390x844-fold.png`
- **Weaknesses**: `@supports (animation-timeline: view())` starts each `<li>` at `opacity: 0.35`, triggering **26 WCAG 2.2 AA `color-contrast` violations** (`1.72:1`–`2.09:1`) when peeking into the mobile viewport.
- **Recommendation (P0)**: Animate `transform` only (keep `opacity: 1` at all times, or start at `opacity: 0.9` with no contrast drop).

### 1.4 Expertise Sticky Deck (`ExpertiseShowcase.tsx`)
- **Screenshot**: `sections/home-expertise-stage1.png`, `sections/home-expertise-stage3.png`
- **Strengths**: Bold dark-mode contrast break, strong iconography, clear service index on left.
- **Weaknesses**:
  1. Overlapping ghost text bleed-through between cards (`home-expertise-stage1.png`).
  2. `inert={deck && index !== active}` hides 3 of 4 service links from AI agents and keyboard users on desktop (Agentic Tasks #4 & #5 FAIL).
  3. Consumes `~2,000px` of vertical scroll runway.
- **Recommendation (P1)**: Replace scroll-hijack `inert` stack with a clean **clickable + scroll-synced tabbed showcase** (opaque cards, zero ghosting, compact `~680px` height, all 4 service links accessible via clean tab controls without `inert` traps).

### 1.5 Selected Work (`HomePage.tsx#work`)
- **Screenshot**: `sections/home-selected-work.png`
- **Strengths**: Strong editorial copper route line connecting heading → flagship → 2 supporting cards; clean illustrative workflow diagram.
- **Weaknesses**:
  1. Dashed border on `TFN`, `NVI`, `TBC` (`data-placeholder="true"`) looks unfinished.
  2. `aria-labelledby` on `<a class="selected-case">` triggers WCAG 2.5.3 `label-content-name-mismatch`.
  3. `.editorial-skip` visually leaked at top-left when scrolled.
- **Recommendation (P1)**: Use solid subtle border for monograms, remove `aria-labelledby` (let natural link text or stretched heading link provide accessible name), fix `.editorial-skip`.

### 1.6 The Strategic Ascent (`StrategicAscent.tsx`)
- **Screenshots**: `sections/home-ascent-stage1-audit.png`, `stage3-foundations.png`, `stage6-scale.png`
- **Strengths**: Signature memorable Himalayan metaphor, crisp dark palette, accessible manual stage buttons, all 6 stages present as semantic `<h3>` in HTML.
- **Weaknesses**: Runs `201` synchronous `SVGPathElement.getPointAtLength()` calls inside `useEffect` on mount; 6 duplicated `ascent-clouds.webp` (`128 kB`) animated layers add GPU compositing weight; `~2,150px` desktop scroll runway.
- **Recommendation (P2)**: Defer `measureRoute()` until `#everest` approaches viewport (`IntersectionObserver`), reduce cloud layers from 6 → 2 lightweight CSS layers, and tighten desktop scroll runway by ~35%.

### 1.7 Companies Marquee (`BrandShowcase.tsx`)
- **Screenshots**: `sections/home-brands-marquee.png`, `interactions/home-brands-hover.png`
- **Strengths**: Crisp, transparent, uniform single-row B&W-to-color marquee matching the target aesthetic.
- **Weaknesses**: Continuous infinite CSS motion with zero pause control fails WCAG 2.2.2 (Pause, Stop, Hide) and causes Playwright hover stability timeouts (`element is not stable`).
- **Recommendation (P2)**: Keep visual aesthetic identical, add a subtle unobtrusive pause/play icon button (matching the Hero & Ascent pause buttons) or pause on `:focus-within` for WCAG 2.2.2 compliance while keeping smooth continuous hover behavior if desired.

### 1.8 Homepage Blogs & FAQ (`HomePage.tsx#blog`, `#faq`)
- **Screenshots**: `sections/home-blogs.png`, `sections/home-faq-expanded.png`
- **Strengths**: Clean 3-column editorial card grid, native accessible `<details>`/`<summary>` with `<h3>` questions synced 1:1 with `FAQPage` JSON-LD.
- **Weaknesses**: `InsightCard.tsx` uses `aria-labelledby="blog-card-..."` triggering WCAG 2.5.3 `label-content-name-mismatch` on all 3 cards.
- **Recommendation (P1)**: Refactor `InsightCard` link pattern so the `<a>` wraps the `<h3>` with CSS `::after { position: absolute; inset: 0; }` (full clickable card, zero `label-content-name-mismatch`).

### 1.9 Homepage Closing CTA & Footer (`Footer.tsx`)
- **Screenshot**: `sections/site-footer.png`
- **Strengths**: Warm Himalayan valley silhouette, prominent `Let's connect.`, clickable email (`madhyam.growth@gmail.com`) and phones (`9815353396 / 9847214863`), clean footer nav.
- **Weaknesses**: `footer-valley.webp` (`51 kB`) is well optimized; zero accessibility or contrast defects found in Footer (`100` A11y).

---

## Pages 2–7: Interior Pages Audit

| Page | Screenshots | Lighthouse (Mob / Desk) | Visual & UX Strengths | Specific Weaknesses & Fixes |
|---|---|---|---|---|
| **Work (`/work`)** | `desktop/work-1440x900-fold.png`, `interactions/work-filtered.png` | `98 / 100` Perf · `100` A11y | Unified centered hero, working discipline filter, crisp flagship card + Growth Architecture + Marquee | Duplicate `aria-label="Call to action"` on 2 `<PageCta>` bands (`landmark-unique`, P1). Case cards could include a 1-line "Role / Market" badge for faster scanning (P3). |
| **Case Study (`/work/:slug`)** | `desktop/work-the-film-nepal-1440x900-full.png` | `99 / 100` Perf · `100` A11y | Clean 2-col layout, sticky metadata + workflow diagram, Prev/Next nav | Zero axe violations! Strong candidate for adding real visual artifacts/deliverable previews in Stage 2 CMS (P3). |
| **Services (`/services`)** | `desktop/services-1440x900-fold.png`, `interactions/services-capability-tab2.png` | `99 / 100` Perf · `100` A11y | Clear 3 pillars, working interactive capability tabs, distinct Engagement Models + 90-day horizon | (1) Duplicate `aria-label="Call to action"` (`landmark-unique`, P1); (2) `Inquire` links hit `/contact?service=` prefill bug (P0); (3) Card 1 `<h2>` wraps to 2 lines (P3). |
| **Service Detail (`/services/:slug`)** | `desktop/services-seo-1440x900-full.png` | `100 / 100` Perf · `100` A11y | Clean methodology checklist + related cases with logos | Zero axe violations! Add brief FAQ or expected timeline summary block (P3). |
| **About (`/about`)** | `desktop/about-1440x900-fold.png`, `mobile/about-390x844-full.png` | `95 / 100` Perf · `100` A11y | Authentic portrait, strong stats row, crisp route timeline, animated skill bars | Zero axe violations! Mobile LCP is `2,297ms` because `madhyam-hero-960.webp` (`123 kB`) lacks a `560w` responsive `srcSet` + `fetchPriority="high"` (P1). |
| **Blogs (`/blogs`)** | `desktop/blogs-1440x900-fold.png` | `99 / 100` Perf · `100` A11y | Clean editorial magazine header, working category pills, strong photography | (1) Featured card `<h2>` renders in light `400` weight instead of bold `Sora 650` (P2); (2) `label-content-name-mismatch` on `InsightCard` (P1). |
| **Blog Post (`/blogs/:slug`)** | `desktop/blog-migration-1440x900-full.png` | `99 / 100` Perf · **`96 / 95` A11y** | Sticky "On this page" TOC, comfortable `680px` reading measure | (1) `data-text-reveal="pending"` drops `<aside class="blog-author">` contrast to `2.05:1` (P0); (2) Related `InsightCard` `label-content-name-mismatch` (P1). |
| **Contact & Book Audit (`/contact`, `/book-audit`)** | `interactions/contact-form-prepared.png` | `98–100 / 100` Perf · `100` A11y | Clean 2-col layout, 7 structured fields, copyable email, clickable phones, 3-step next steps | (1) `?service=` query param prefill fails on hydration (P0); (2) `/book-audit` shares identical sidebar copy with `/contact` (P2); (3) WhatsApp link hidden because `VITE_WHATSAPP_URL` is unset (P2). |
| **404 Page (`/*`)** | `desktop/not-found-404-1440x900-fold.png` | N/A | Clean centered message + homepage CTA, genuine HTTP `404` | Zero axe violations! Adding quick links to Work, Services, and Contact reduces bounce (P3). |
