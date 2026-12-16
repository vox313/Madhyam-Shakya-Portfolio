# Portfolio SEO Audit

## Site-wide review

Reviewed 20 published route variants and the 404 template. The build produces 16 indexable pages, three crawlable blog filters, and the legacy CV alias. The homepage owns the Digital Marketing Strategist query while the profile, services, case studies, and articles satisfy distinct search intents. The full route map and priorities are in [Keyword allocation](KEYWORD_ALLOCATION.md).

| Area | Finding and action |
|---|---|
| Home and About | The hero named the role but described the work broadly. The new lead identifies SEO, content, and paid campaigns in the existing space. About now emphasises the computing background and career record. Replaced an undocumented number-one ranking claim with the four markets already listed in the bio. |
| Services | Updated the consulting hub and each service’s search titles, descriptions, and visible copy. The SEO detail owns technical SEO and SEO strategist intent. The existing CTA position connects SEO and performance visitors to relevant guides. |
| Work | Clarified the Work heading, each case’s search intent and actual contribution, and the link from proof to the related service. Outcomes reflect the existing case information and approved metrics are a future opportunity. |
| Blogs | Kept the article templates and improved the advice on redirect testing, GA4 enquiries, and campaign evaluation. Used the actual cover images and accurate alt text in social previews and Article markup. Single-entry category filters remain accessible and crawlable with `noindex`. Individual guides remain eligible for indexing and discoverable directly from the blog index and homepage. [Google guidance on noindex](https://developers.google.com/search/docs/crawling-indexing/block-indexing) |
| Contact and audit | Clarified the difference between submitting a project brief and asking for a free diagnostic review. Existing forms, project-prefill links, and contact channels serve both intents. |
| URLs and crawl | Existing slugs support clear service and topic paths. Generated canonicals strip query strings and trailing slashes. The sitemap lists 16 same-origin indexable URLs and supports real last-modified dates when available. The host configurations redirect `/cv` to `/about`. Live redirects and HTTP status codes still require hosting verification. [Google canonical guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls) · [Google sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) |
| Structured data | Retained the person, profile, website, service, case study, and article entities. The stable person entity points to About and article images point to the actual covers. Interior pages use parent links where useful, including Work, Services, and Blogs. Structured breadcrumbs describe the page hierarchy. [Google Article guidance](https://developers.google.com/search/docs/appearance/structured-data/article) |
| Images and layout | Checked existing WebP assets, intrinsic sizes, and alt text. Corrected the About portrait’s intrinsic dimensions while retaining its CSS crop. Reviewed one H1 per route and section heading order. Content fits the existing components without new layout sections. |
| Page speed and Core Web Vitals | Existing responsive hero imagery, local fonts, and prerendering provide a performance baseline. The saved mobile lab baseline logged 1.74 s LCP and 0.0015 CLS on the homepage. Field data for LCP, INP, and CLS is required to assess the live experience. [Core Web Vitals guidance](https://web.dev/articles/vitals) |

## Measuring the release

1. After deployment, confirm HTTPS, status codes, and the robots and sitemap endpoints. Submit the sitemap in Search Console and Bing Webmaster Tools. Inspect the homepage, one service, one article, and one category filter for selected canonicals and indexing status.
2. Compare the first complete 28-day period after release with the prior comparable period. Track impressions, clicks, and landing pages for the primary term, location variants, service terms, and named cases. Review each page’s query mix before adjusting its content.
3. Where analytics and lead records are available, track completed enquiries and whether they qualify. Use landing-page cohorts to distinguish commercial outcomes from improvements in visibility alone.
4. Review mobile and desktop Core Web Vitals in Search Console when field data is available. Use Lighthouse to diagnose regressions and report LCP, INP, and CLS at the 75th percentile where real-user data exists. [Core Web Vitals guidance](https://web.dev/articles/vitals)

The configured public URL could not be reached from this workspace. Live index coverage, external link status, real-user performance, and conversion baselines remain unverified.

## Local verification

The production build and lint passed. The SEO validator passed all 849 checks across the prerendered output, including titles, heading order, image attributes, canonical URLs, sitemap eligibility, structured data, and internal route links.

Chrome compared the 19 browsable routes at 320, 390, 768, and 1440 pixels. All 76 comparisons had zero horizontal overflow and no browser errors. Separate browser checks confirmed service-to-article navigation, table-of-contents anchors, client-side metadata updates, the prefilled contact form, and the local server’s legacy redirect and missing-page status.

Two repeat mobile Lighthouse runs measured homepage performance at 95–96, SEO at 100, LCP at 1.75 s, and CLS at 0.0015. An earlier homepage run measured performance at 61, with a similarly low baseline result driven by high total blocking time. The migration guide scored 97 for performance and 100 for SEO in one mobile run. These lab measurements show run-to-run variability and do not establish real-user INP or a speed improvement.

## Earlier technical implementation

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
- Added `BreadcrumbList` JSON-LD for the interior route hierarchy.
- Refactored XML sitemap generation to emit strictly `<loc>` (plus accurate `<lastmod>` only when provided), excluding `/cv`, `/404`, and `noindex` pages.
- Upgraded `public/social-preview.jpg` to a branded `1200 × 630` JPEG and added complete `og:image:*` and `twitter:image:alt` tags.
- Upgraded `HOME_FAQS` to structured CMS-ready `FaqItem[]` records with defensive `filterValidFaqs()` synchronization between UI and `FAQPage` JSON-LD.
- Added descriptive `coverAlt` attributes on all blog images and explicit `width`/`height` on the About portrait.
- Added `VITE_INDEXING_ENABLED`, `VITE_GSC_VERIFICATION`, `VITE_BING_VERIFICATION`, `vercel.json` 301 redirect `/cv → /about`, and `public/_redirects` 301 rule.
- Implemented `scripts/validate-seo.mjs` (`npm run validate:seo`) testing both unit edge cases and all 21 prerendered HTML files.

## Remaining Launch Dependencies (Not Code Defects)

1. **Production domain**. The build falls back to the configured Vercel origin. Set `VITE_SITE_URL` if the public hostname changes.
2. **Verified publication dates**: Blog posts omit `datePublished` / `dateModified` until exact authentic publication dates are confirmed or managed via CMS.
3. **Search Console, Bing & analytics**. Google verification is configured. Confirm ownership in the dashboards and check the optional Bing and analytics settings before using reporting data.
4. **Live external validation**: Schema Markup Validator, Google Rich Results Test, LinkedIn Post Inspector, and live HTTP 200/301/404 header checks must be run after public deployment.
