# 08 — Technical SEO Audit

Verified via Lighthouse `13.7.0` SEO category (`100/100` across all 10 tested routes on mobile & desktop), `scripts/validate-seo.mjs` (**810/810 checks passed**), and Playwright HTTP/HTML crawl.

## What Passes (Verified in `dist/`)

- **Lighthouse SEO Score**: **`100/100`** on every route (Mobile & Desktop).
- **Crawlability & Prerendering**: All 20 public routes + `404.html` ship complete initial HTML (`<h1>`, copy, JSON-LD, `<a href>` links) before JavaScript executes.
- **Unique Titles & Descriptions**: Zero duplicate titles or descriptions across all 19 indexable routes; zero `undefined`/`null`/`[object Object]` tokens.
- **Heading Hierarchy**: Exactly `1` `<h1>` per page and `0` skipped heading levels across all 21 HTML files.
- **Structured Data (`@graph`)**: Valid `Person`, `WebSite`, `WebPage`, `ProfilePage`, `CollectionPage`, `ContactPage`, `CreativeWork`, `Service`, `ItemList`, `Blog`, `BlogPosting`, `FAQPage`, and `BreadcrumbList` — strictly zero disallowed `LocalBusiness`/`Offer`/`Review` types.
- **HTTP Status & Duplicate Handling**: `/cv → /about` returns `301` in `vercel.json` / `_redirects` and `noindex, follow` + canonical `/about` in HTML; unknown URLs return genuine `404` (`noindex, follow`).
- **Social Sharing**: Branded `1200 × 630` `public/social-preview.jpg` + complete `og:*`, `article:*`, and `twitter:*` tags.
- **Internal Linking**: 0 broken internal links, 0 orphan routes.

## Remaining Technical SEO Improvements Identified

1. **P1 — Production Domain (`VITE_SITE_URL`) Not Yet Configured**: Local build intentionally omits `<link rel="canonical">` and `dist/sitemap.xml` until the approved HTTPS domain is set in hosting env variables.
2. **P1 — Add `public/llms.txt` for AI Search & Agentic Crawlers**: Complements `robots.txt` and `sitemap.xml` for LLM-powered discovery engines.
3. **P2 — Title Length Tightening on 2 Case Studies**:
   - `/work/nightvision`: `"Night Vision International Case Study — Cross-market marketing | Madhyam Shakya"` (`79` chars — truncates in SERPs; shorten to ~58 chars, e.g. `"Night Vision International Case Study | Madhyam Shakya"`).
   - `/work/the-british-college`: `"The British College Case Study — Education marketing | Madhyam Shakya"` (`69` chars; shorten to `"The British College Admissions Case Study | Madhyam Shakya"`).
4. **P2 — `BlogPosting` Dates Pending Stage 2 CMS**: `datePublished` and `dateModified` are accurately omitted rather than fabricated; add verified dates when publishing articles through the Stage 2 CMS to unlock full Google Article rich-result eligibility and `<lastmod>` in `sitemap.xml`.
5. **P3 — `BreadcrumbList` Parity**: Visible `<Breadcrumbs />` was removed per user design preference while `BreadcrumbList` JSON-LD remains valid for SERP hierarchy; monitor Search Console post-launch to confirm clean structured data parsing.
