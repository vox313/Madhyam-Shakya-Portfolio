# Technical SEO Audit Report (Before & After)

## Baseline Issues Identified Before Master Prompt 04

1. **Monolithic SEO file without fallback or validation layer**: `src/data/seo.ts` lacked typed CMS-ready `SEOFields`, null/empty/whitespace fallback handling, canonical URL sanitization, and programmatic validation.
2. **Schema policy violations**:
   - `/services` emitted `ProfessionalService` (a `LocalBusiness` subtype) and `OfferCatalog` / `Offer`, misrepresenting an individual portfolio as a local business/storefront.
   - `Person` schema exposed a personal mobile telephone number.
   - Pages lacked consistent `WebPage` + `ImageObject` nodes linked to `#website` and `#person`.
   - `BreadcrumbList` JSON-LD was emitted across 19 interior pages without any matching visitor-facing `<nav aria-label="Breadcrumb">` trail.
3. **Sitemap compliance issues**:
   - `scripts/prerender.mjs` emitted `<priority>`, `<changefreq>`, and synthetic build-date `<lastmod>` values across all URLs rather than strictly accurate modification timestamps.
4. **Incomplete Open Graph & Social Sharing tags**:
   - Missing `og:image:alt`, `og:image:width`, `og:image:height`, `twitter:image:alt`, and `article:section`.
   - `public/social-preview.jpg` was `1120 × 630` and unbranded rather than the `1200 × 630` standard branded card.
5. **Non-CMS-ready FAQ model**:
   - `HOME_FAQS` lacked `id`, `order`, `published`, and `page` fields and lacked filtering against empty or unpublished entries.
6. **Image SEO gaps**:
   - Featured and article cover images on `BlogsPage.tsx` and `InsightCard.tsx` had empty `alt=""` attributes instead of descriptive editorial alt text.
   - `AboutPage.tsx` portrait lacked explicit `width` and `height` attributes.
7. **Environment-aware indexing & verification gaps**:
   - No `VITE_INDEXING_ENABLED` safeguard for preview/staging environments.
   - No `VITE_GSC_VERIFICATION` / `VITE_BING_VERIFICATION` support.
   - No hosting-level 301 redirect for `/cv → /about` or explicit `Content-Type: application/xml` header on `/sitemap.xml`.
8. **No automated SEO test suite**:
   - No build-time or CI verification for fallback edge cases, duplicate titles/descriptions, JSON-LD integrity, broken internal links, or FAQ/breadcrumb DOM parity.

## Completed Fixes

- Created modular, CMS-ready SEO library (`src/types/seo.ts`, `src/config/site.ts`, `src/lib/seo/*`, `src/components/seo/*`).
- Replaced `ProfessionalService` / `Offer` with compliant `CollectionPage` + `ItemList` + `Service`, removed personal phone from `Person` JSON-LD, added `WebPage` & `ImageObject` nodes across all indexable routes.
- Built accessible `<Breadcrumbs />` (`<nav aria-label="Breadcrumb">`) synchronized 1:1 with `BreadcrumbList` JSON-LD on all interior pages.
- Refactored XML sitemap generation to emit strictly `<loc>` (plus accurate `<lastmod>` only when provided), excluding `/cv`, `/404`, and `noindex` pages.
- Upgraded `public/social-preview.jpg` to a branded `1200 × 630` JPEG and added complete `og:image:*` and `twitter:image:alt` tags.
- Upgraded `HOME_FAQS` to structured CMS-ready `FaqItem[]` records with defensive `filterValidFaqs()` synchronization between UI and `FAQPage` JSON-LD.
- Added descriptive `coverAlt` attributes on all blog images and explicit `width`/`height` on the About portrait.
- Added `VITE_INDEXING_ENABLED`, `VITE_GSC_VERIFICATION`, `VITE_BING_VERIFICATION`, `vercel.json` 301 redirect `/cv → /about`, and `public/_redirects` 301 rule.
- Implemented `scripts/validate-seo.mjs` (`npm run validate:seo`) testing both unit edge cases and all 21 prerendered HTML files.

## Remaining Launch Dependencies (Not Code Defects)

1. **Approved production domain (`VITE_SITE_URL`)**: Must be set in hosting environment before canonicals and `sitemap.xml` are emitted.
2. **Verified publication dates**: Blog posts omit `datePublished` / `dateModified` until exact authentic publication dates are confirmed or managed via CMS.
3. **Search Console, Bing & optional GA4**: Verification tokens and analytics IDs remain blank until domain ownership and privacy/consent requirements are confirmed.
4. **Live external validation**: Schema Markup Validator, Google Rich Results Test, LinkedIn Post Inspector, and live HTTP 200/301/404 header checks must be run after public deployment.
