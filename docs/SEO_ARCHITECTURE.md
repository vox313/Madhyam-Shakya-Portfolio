# Technical SEO Architecture

## Overview

The portfolio runs on **React 19 + TypeScript + Vite 6 + React Router 7** with **build-time static SSR prerendering** (`scripts/prerender.mjs`). Rather than relying on client-side JavaScript to populate metadata after load, every public route is rendered to full static HTML with route-specific `<head>` tags, JSON-LD structured data, semantic landmarks, and crawlable internal links—then hydrated seamlessly in the browser for interactive motion and SPA transitions.

## Module Layout

```text
src/
├── types/seo.ts                        # CMS-ready SEOFields, FaqItem, BreadcrumbItem, SitemapEntry interfaces
├── config/site.ts                      # Single source of truth for global brand/SEO defaults & env variables
├── lib/seo/
│   ├── generateCanonical.ts            # HTTPS production origin validation, trailing-slash normalization, param stripping
│   ├── resolveMetadata.ts              # Deterministic fallback hierarchy & null/empty/corrupt value sanitizer
│   ├── generateStructuredData.ts       # Schema.org @graph builder & safe JSON-LD serializer
│   ├── generateSitemap.ts              # Google-compliant XML sitemap & environment-aware robots.txt builders
│   └── validateMetadata.ts             # Programmatic metadata, FAQ, canonical & JSON-LD validator
├── components/
│   ├── seo/
│   │   ├── SEOHead.tsx                 # Singleton client-side head & JSON-LD synchronizer on route transitions
│   │   └── JsonLd.tsx                  # Reusable safe JSON-LD script renderer
│   ├── layout/RouteMetadata.tsx        # Connects React Router pathname to getPageMetadata() + <SEOHead />
│   └── ui/Breadcrumbs.tsx              # Accessible visible breadcrumb trail synchronized 1:1 with BreadcrumbList JSON-LD
├── data/seo.ts                         # Route registry mapping static & dynamic content to resolveMetadata()
└── entry-prerender.tsx                 # SSR entry point exporting renderPage() and SEO utilities

scripts/
├── prerender.mjs                       # Build-time static HTML, robots.txt, and sitemap.xml generator
└── validate-seo.mjs                    # Automated unit + prerendered HTML SEO validation suite
```

## Rendering Strategy & JavaScript SEO

1. **Build-Time Static HTML Prerendering**: `npm run build` compiles the client bundle, compiles `src/entry-prerender.tsx` in SSR mode, and runs `scripts/prerender.mjs` to render every public route plus `404.html` into `dist/`.
2. **Initial HTML Payload**: Crawlers receive complete `<title>`, `<meta name="description">`, `<meta name="robots">`, Open Graph, Twitter Card, `<link rel="canonical">` (when `VITE_SITE_URL` is configured), JSON-LD `<script type="application/ld+json">`, primary `<h1>`, visible copy, visible FAQ accordions, visible breadcrumbs, and all `<a href>` internal links before any JavaScript executes.
3. **Browser-Safe Hydration**: All browser-dependent effects (`GSAP`, `ScrollTrigger`, `IntersectionObserver`, `ResizeObserver`, `matchMedia`) execute strictly inside `useEffect` hooks so SSR builds cleanly with zero hydration mismatches.
4. **Client-Side Route Transitions**: Navigating via React Router triggers `RouteMetadata` → `SEOHead`, which updates singleton head tags and removes stale route-specific tags (such as `article:*` properties when leaving a blog post).

## Hosting & HTTP Status Handling

- **Vercel** (`vercel.json`): `cleanUrls: true`, `trailingSlash: false`, permanent redirect `/cv → /about`, XML content-type header on `/sitemap.xml`, and security headers. Non-existent routes serve `dist/404.html` with HTTP `404`.
- **Netlify** (`public/_redirects`): `/cv /about 301` and `/* /404.html 404` for genuine 404 status codes.
