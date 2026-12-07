# 01 — Project Architecture & Technical Stack

## Framework & Runtime Stack

| Layer | Technology | Version | Notes |
|---|---|---|---|
| UI Framework | React + React DOM | `19.1.0` | Hydrates static prerendered HTML via `hydrateRoot` |
| Language | TypeScript | `~5.8.2` | Strict compilation (`tsc -b`) |
| Build Tool | Vite | `6.3.2` (`6.4.6` resolved) | Dual build: client SPA + SSR prerender bundle |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) + 11 modular CSS files | `4.1.4` | Single bundled CSS (`112.16 kB` raw / `24.46 kB` gzip) |
| Routing | React Router DOM | `7.5.0` | Client `BrowserRouter` + build-time `StaticRouter` |
| Animation | GSAP + `@gsap/react` + CSS Animations + Web Animations API | `3.15.1` | GSAP lazy-imported only when `#everest` enters viewport |
| Icons | `lucide-react` | `1.88.0` | Tree-shaken inline SVGs |
| Prerendering | Custom Node script (`scripts/prerender.mjs`) | Node `24.16.0` | Generates 20 static route HTML files + `404.html` + `robots.txt` + `sitemap.xml` |

## Directory Structure (`src/`)

- `src/assets/` — Cleanly organized into `logos/` (7 transparent company logos), `blog/` (3 WebP covers), `images/` (5 WebP portraits & illustrations). **64 total files in `src/`, 0 unused.**
- `src/components/home/` — `SplashIntro`, `EditorialHero`, `CapabilityOrbit`, `ExpertiseShowcase`, `StrategicAscent`, `BrandShowcase`.
- `src/components/layout/` — `Navbar`, `Footer`, `PageLayout`, `RouteMetadata`, `ScrollToTop`.
- `src/components/seo/` — `SEOHead`, `JsonLd`.
- `src/components/ui/` — `BrandLogo`, `BrandMark`, `InsightCard`, `PageCta`, `PageHero`, `WorkDiagram`.
- `src/config/site.ts` & `src/lib/seo/*` & `src/types/seo.ts` — Centralized, CMS-ready SEO resolution, canonical generation, Schema.org `@graph`, sitemap, and validation.
- `src/data/` — `clients.ts`, `experience.ts`, `expertise.ts`, `insights.ts`, `portfolio.ts`, `seo.ts`, `site.ts`.
- `src/pages/` — `HomePage`, `WorkPage`, `ServicesPage`, `AboutPage`, `BlogsPage`, `ContactPage`, `NotFoundPage`.

## Production Bundle Footprint (`dist/`)

| Artifact | Raw Size | Gzipped | Observation |
|---|---|---|---|
| `react-vendor.js` | `223.06 kB` | `69.18 kB` | React 19 + ReactDOM (~51% unused on initial `/` paint per Lighthouse) |
| `index.js` | `121.69 kB` | `36.99 kB` | All 7 pages eagerly bundled together (no `React.lazy` route splitting) |
| `gsap.js` + `ScrollTrigger.js` | `115.37 kB` | `46.39 kB` | Properly code-split via dynamic `import()` inside `StrategicAscent.tsx` |
| `router.js` | `39.13 kB` | `14.24 kB` | React Router v7 |
| `index.css` | `112.16 kB` | `24.46 kB` | Single render-blocking stylesheet; `54.3%` unused on `/` (`13.3 kB` gzip savings) |
| Fonts (`sora` + `instrumentsans`) | `~55 kB` | WOFF2 | Self-hosted variable Latin subsets; both preloaded in `index.html` |

## Architectural Verdict (Stay on React + Vite)

**Do NOT migrate to Next.js.** The current Vite 6 + custom SSR static prerender architecture already achieves `98–100` Mobile Performance and `100` Desktop Performance on 9 of 10 routes (`FCP ~940ms` simulated slow 4G, `275ms` desktop) with zero Node server runtime cost. The homepage's performance drop is caused entirely by client-side homepage JS/CSS (`SplashIntro`, `usePortfolioTextReveal`, render-blocking CSS), not by React or Vite.

## Technical Debt Identified

1. **No route-level code splitting**: `src/router.tsx` statically imports all 7 page modules into `index.js`.
2. **Legacy unused CSS rules**: `src/styles/index.css` retains `@keyframes` (`wave`, `floaty`, `spinOrbit`, `rankClimb`, `cloudStream`, etc.) and `.glass-dark`/`.glass-light` utilities from older iterations (`~13 kB` unused CSS).
3. **Unused dependency**: `@gsap/react` (`package.json:13`) is listed in `dependencies` but never imported anywhere in `src/` (only `gsap` and `gsap/ScrollTrigger` are imported directly).
4. **Conflicting CSS custom property overrides**: `:root` is defined twice—first in `editorial.css:1-15` (`--editorial-paper: #f7f6f2`, `--editorial-blue: #345c85`, `--editorial-serif: 'Instrument Serif'`) and then overridden in `portfolio.css:17-29` (`--editorial-paper: #f6f5ef`, `--editorial-blue: #254d70`), leaving dead `--editorial-serif` / `Plus Jakarta Sans` / `JetBrains Mono` references that aren't loaded.
