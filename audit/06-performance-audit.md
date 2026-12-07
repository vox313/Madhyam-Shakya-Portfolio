# 06 — Website Performance Audit

## Testing Methodology & Environment

- **Tooling**: Chrome `158.0.8127.108` (headless), Lighthouse `13.7.0`, Playwright `1.65.2` CDP Trace.
- **Target**: Production build (`dist/`) served over local HTTP/1.1 with gzip compression and immutable asset caching (mirroring Vercel production headers).
- **Methodology**: **3 runs per route** on both Mobile (Moto G Power, 4× CPU slowdown, slow 4G `1.6 Mbps / 150ms RTT`) and Desktop (`1350×940`, 1× CPU, `10 Mbps / 40ms RTT`). Medians reported below.
- **Laboratory vs. Field Distinction**: All figures below are **local production-build laboratory benchmarks**. Real-user CrUX field metrics (LCP, INP, CLS) are not yet available until the site is publicly deployed and accumulates sufficient traffic.
- **Raw Artifacts**: `audit/reports/lighthouse/*.json`, `audit/reports/network-waterfalls/*.json`, `audit/reports/performance-traces/home-cold-with-splash-trace.json`.

---

## Median Lighthouse Benchmark Matrix (3 Runs per Route)

### Mobile (Simulated Moto G Power · Slow 4G · 4× CPU)

| Route | Perf | A11y | BP | SEO | FCP | LCP | Speed Index | TBT | CLS | Main Thread | Requests | Transfer |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **`/` (Homepage)** | **77** | **96** | 100 | 100 | 1,043 ms | 1,774 ms | 2,072 ms | **1,035 ms** | 0 | **5,231 ms** | 9 | 265 kB |
| `/work` | 98 | 100 | 100 | 100 | 951 ms | 951 ms | 951 ms | 159 ms | 0 | 1,336 ms | 10 | 310 kB |
| `/work/the-film-nepal` | 99 | 100 | 100 | 100 | 948 ms | 948 ms | 948 ms | 64 ms | 0 | 1,020 ms | 8 | 212 kB |
| `/services` | 99 | 100 | 100 | 100 | 949 ms | 949 ms | 949 ms | 101 ms | 0 | 1,148 ms | 8 | 214 kB |
| `/services/seo` | 100 | 100 | 100 | 100 | 946 ms | 946 ms | 946 ms | 41 ms | 0 | 892 ms | 8 | 210 kB |
| `/about` | 95 | 100 | 100 | 100 | 1,012 ms | **2,297 ms** | 1,013 ms | 208 ms | 0 | 1,412 ms | 9 | 334 kB |
| `/blogs` | 99 | 100 | 100 | 100 | 934 ms | 2,212 ms | 934 ms | 39 ms | 0 | 944 ms | 10 | 369 kB |
| `/blogs/website-migration-checklist` | 99 | **96** | 100 | 100 | 936 ms | 1,986 ms | 1,009 ms | 44 ms | 0 | 965 ms | 10 | 369 kB |
| `/contact` | 98 | 100 | 100 | 100 | 943 ms | 943 ms | 1,029 ms | 173 ms | 0 | 1,294 ms | 8 | 212 kB |
| `/book-audit` | 100 | 100 | 100 | 100 | 945 ms | 945 ms | 973 ms | 66 ms | 0 | 980 ms | 8 | 212 kB |

### Desktop (`1350×940` · 1× CPU · 10 Mbps)

| Route | Perf | A11y | BP | SEO | FCP | LCP | Speed Index | TBT | CLS | Main Thread |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **`/` (Homepage)** | 96 | 100 | 100 | 100 | 308 ms | 438 ms | 818 ms | 163 ms | 0.009 | 1,104 ms |
| `/work` | 100 | 100 | 100 | 100 | 275 ms | 275 ms | 275 ms | 0 ms | 0 | 224 ms |
| `/work/the-film-nepal` | 100 | 100 | 100 | 100 | 272 ms | 272 ms | 272 ms | 0 ms | 0 | 218 ms |
| `/services` | 100 | 100 | 100 | 100 | 282 ms | 282 ms | 291 ms | 0 ms | 0 | 240 ms |
| `/services/seo` | 100 | 100 | 100 | 100 | 283 ms | 283 ms | 290 ms | 0 ms | 0 | 212 ms |
| `/about` | 100 | 100 | 100 | 100 | 283 ms | 502 ms | 375 ms | 0 ms | 0 | 235 ms |
| `/blogs` | 100 | 100 | 100 | 100 | 277 ms | 487 ms | 277 ms | 0 ms | 0 | 221 ms |
| `/blogs/website-migration-checklist` | 100 | **95** | 100 | 100 | 276 ms | 481 ms | 311 ms | 0 ms | 0 | 226 ms |
| `/contact` | 100 | 100 | 100 | 100 | 282 ms | 282 ms | 288 ms | 0 ms | 0 | 231 ms |
| `/book-audit` | 100 | 100 | 100 | 100 | 285 ms | 285 ms | 305 ms | 0 ms | 0 | 228 ms |

---

## Root Cause Analysis: Why Your Screenshot Showed `Performance 34` (FCP `2.4s`, LCP `4.5s`, SI `2.9s`)

Comparing your DevTools screenshot against our production-build benchmarks reveals **both** the environment multiplier AND the exact code bottlenecks:

1. **Dev Server vs. Production Prerender Gap**:
   - Running Lighthouse against `npm run dev` serves unbundled, unminified ESM modules (no SSR HTML prerender, no gzip, dozens of waterfall requests), pushing FCP to `2.4s` and delaying `SplashIntro` completion to `~4.5s` (causing the `4.5s` LCP and `34` score).
   - Even on the **optimized production build**, `/` mobile still drops from `98–100` (all other pages!) down to **`77`** with **`1,035ms` TBT** and **`5,231ms` Main Thread work**!

2. **Confirmed Homepage Mobile Bottlenecks (Backed by `home-mobile.json` Traces)**:
   - **Bottleneck A — `SplashIntro.tsx` (`818ms` Long Task + `34.9ms` Forced Reflow + Speed Index Penalty)**:
     - Opening `<dialog class="site-intro">` immediately after hydration, triggering 22 `setLetters()` React renders + 22 Web Audio `AudioBuffer` creations + `getBoundingClientRect()` docking animation creates a **`818ms` long task** in `react-vendor` at `t=2,776ms`, inflating Mobile TBT from `~100ms` → **`1,035ms`** and Speed Index from `~950ms` → **`2,072ms`**.
   - **Bottleneck B — Forced Synchronous Reflows (`72.1ms` total, `forced-reflow-insight: score 0`)**:
     - `SplashIntro.tsx:114` (`overlay.showModal()`): `34.9ms`
     - `usePortfolioTextReveal.ts:34` (interleaved `getBoundingClientRect()` read + `dataset.textReveal` write in loop): `20.7ms`
     - `ScrollToTop.tsx:20` (unconditional `window.scrollTo` on initial mount): `16.5ms`
   - **Bottleneck C — Render-Blocking CSS (`325ms` on Mobile 4G)**:
     - `/assets/index-Cx7Sz3EX.css` (`112.16 kB` raw / `24.46 kB` gzip) blocks First Contentful Paint by `325ms`; Lighthouse reports **`54.3%` (`13.3 kB` gzip) unused CSS** on `/`, primarily legacy keyframes in `src/styles/index.css` and interior-page rules (`pages.css`, `blogs.css`) bundled globally.
   - **Bottleneck D — Homepage LCP Element Breakdown (`lcp-breakdown-insight`)**:
     - LCP Element: `img` (`madhyam-projection-560.webp`, `51.3 kB`, `fetchPriority="high"` + `<link rel="preload">` already present!).
     - Breakdown: TTFB `12.8ms` | Resource Load Delay `64.7ms` | Resource Load Duration `39.4ms` | **Element Render Delay `295.8ms`** (72% of LCP caused by render-blocking CSS + initial hydration).
   - **Bottleneck E — About Page Mobile LCP (`2,297ms`)**:
     - `AboutPage.tsx:38` loads `madhyam-hero-960.webp` (`123 kB`) unconditionally on 390px mobile without a `560w` `srcSet` or `fetchPriority="high"`.
   - **Bottleneck F — Eager JS Bundling (`35.4 kB` Unused JS)**:
     - `router.tsx` eagerly imports all 7 page modules into `index.js` (`121.7 kB` raw) instead of lazy-loading interior routes on client navigation.

## Projected Impact After Recommended Fixes (Hypothesis — To Be Measured Post-Fix)

| Metric (Homepage Mobile) | Current Prod Median | Target | Primary Fix |
|---|---:|---:|---|
| Performance Score | `77` | `95+` | Remove blocking `SplashIntro` modal + fix forced reflows + prune unused CSS |
| TBT | `1,035 ms` | `< 150 ms` | Remove 22× `SplashIntro` re-renders & sync `measureRoute()` on mount |
| Speed Index | `2,072 ms` | `< 1,300 ms` | Hero immediately visible at `t=0` without 3.45s white modal cover |
| LCP | `1,774 ms` | `< 1,400 ms` | Trim render-blocking CSS (`index.css` cleanup + split interior CSS) |
| About Mobile LCP | `2,297 ms` | `< 1,500 ms` | Add `560w` portrait variant + `fetchPriority="high"` |
