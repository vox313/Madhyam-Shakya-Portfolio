# 02 — Complete Route Inventory

Discovered via `src/router.tsx`, `src/data/seo.ts` (`publicPaths`), Navbar, Footer, and internal link crawl across `dist/`.

| # | Route | Template Component | Prerendered File | HTTP Status | Indexable | Sitemap | Notes |
|---|---|---|---|---|---|---|---|
| 1 | `/` | `HomePage` | `dist/index.html` | `200` | Yes | Yes | Primary landing page (10 sections) |
| 2 | `/work` | `WorkPage` | `dist/work/index.html` | `200` | Yes | Yes | Filterable portfolio + Growth Architecture + Marquee |
| 3 | `/work/the-film-nepal` | `WorkDetailPage` | `dist/work/the-film-nepal/index.html` | `200` | Yes | Yes | Flagship organic search case study |
| 4 | `/work/nightvision` | `WorkDetailPage` | `dist/work/nightvision/index.html` | `200` | Yes | Yes | Cross-market (Nepal & AU) case study |
| 5 | `/work/the-british-college` | `WorkDetailPage` | `dist/work/the-british-college/index.html` | `200` | Yes | Yes | Education admissions case study |
| 6 | `/services` | `ServicesPage` | `dist/services/index.html` | `200` | Yes | Yes | 3 pillars + capability tabs + engagement models |
| 7 | `/services/seo` | `ServiceDetailPage` | `dist/services/seo/index.html` | `200` | Yes | Yes | SEO detail + related cases |
| 8 | `/services/social-media-marketing` | `ServiceDetailPage` | `dist/services/social-media-marketing/index.html` | `200` | Yes | Yes | Social media detail + related cases |
| 9 | `/services/performance-marketing` | `ServiceDetailPage` | `dist/services/performance-marketing/index.html` | `200` | Yes | Yes | Paid acquisition detail + related cases |
| 10 | `/about` | `AboutPage` | `dist/about/index.html` | `200` | Yes | Yes | Profile, portrait, timeline, skills, education |
| 11 | `/cv` | `AboutPage` (alias) | `dist/cv/index.html` | `301 → /about` | No (`noindex`) | No | Legacy alias redirected in `vercel.json` & `_redirects` |
| 12 | `/blogs` | `BlogsPage` | `dist/blogs/index.html` | `200` | Yes | Yes | Category pills + featured guide + grid |
| 13 | `/blogs/category/technical-seo` | `BlogsPage` | `dist/blogs/category/technical-seo/index.html` | `200` | Yes | Yes | 1 article |
| 14 | `/blogs/category/measurement` | `BlogsPage` | `dist/blogs/category/measurement/index.html` | `200` | Yes | Yes | 1 article |
| 15 | `/blogs/category/strategy` | `BlogsPage` | `dist/blogs/category/strategy/index.html` | `200` | Yes | Yes | 1 article |
| 16 | `/blogs/website-migration-checklist` | `BlogPostPage` | `dist/blogs/website-migration-checklist/index.html` | `200` | Yes | Yes | Sticky TOC + prose + author + related |
| 17 | `/blogs/organic-search-enquiries` | `BlogPostPage` | `dist/blogs/organic-search-enquiries/index.html` | `200` | Yes | Yes | Sticky TOC + prose + author + related |
| 18 | `/blogs/plan-before-buying-more-ads` | `BlogPostPage` | `dist/blogs/plan-before-buying-more-ads/index.html` | `200` | Yes | Yes | Sticky TOC + prose + author + related |
| 19 | `/contact` | `ContactPage` | `dist/contact/index.html` | `200` | Yes | Yes | Brief form (7 fields) + direct contact sidebar |
| 20 | `/book-audit` | `ContactPage (audit)` | `dist/book-audit/index.html` | `200` | Yes | Yes | Audit-positioned variant of ContactPage |
| 21 | `/*` (404) | `NotFoundPage` | `dist/404.html` | `404` | No (`noindex`) | No | Verified HTTP 404 on unknown URLs |

**Total Public Routes:** 20 (+ 1 custom 404). **Indexable Sitemap URLs:** 19. **Orphan Pages:** 0 (every route is reachable via Navbar, Footer, or contextual page links).
