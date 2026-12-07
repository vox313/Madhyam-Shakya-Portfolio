# Future CMS SEO Requirements (Stage 2 Blueprint)

This document defines the SEO capabilities required when transitioning from local TypeScript content files (`src/data/*`) to a custom React CMS backed by PostgreSQL / Supabase.

## 1. Shared `SEOFields` Database Schema

Every CMS-managed entity (**Pages**, **Case Studies**, **Articles**) should store an `seo` JSONB column (or dedicated columns) matching `src/types/seo.ts`:

```ts
interface SEOFields {
  metaTitle?: string | null;
  metaDescription?: string | null;
  canonicalUrl?: string | null;
  robotsOverride?: string | null;
  ogTitle?: string | null;
  ogDescription?: string | null;
  ogImage?: string | null;
  ogImageAlt?: string | null;
  ogImageWidth?: number | null;
  ogImageHeight?: number | null;
  ogType?: 'website' | 'article' | 'profile' | null;
  twitterCard?: 'summary' | 'summary_large_image' | null;
  twitterTitle?: string | null;
  twitterDescription?: string | null;
  twitterImage?: string | null;
  twitterImageAlt?: string | null;
  indexable?: boolean | null;
  includeInSitemap?: boolean | null;
  lastModified?: string | null;
  publishedAt?: string | null;
}
```

## 2. Admin CMS Capabilities Required

- **Global SEO Settings panel**: Edit site name, title template, default meta title/description, default OG image/alt, verified `sameAs` links, and verification tokens without redeploying code.
- **Per-record SEO editor**: Meta title + description inputs with live character counters and SERP + social sharing previews showing exact resolved fallbacks from `resolveMetadata()`.
- **Slug management & automatic 301 redirects**: Changing a published slug must record a permanent redirect (`old_slug → new_slug`, HTTP 301/308) in a `redirects` table to preserve equity and avoid broken links or chains.
- **Draft / Published / Archived workflow**: Only `status = 'published'` records may appear in public routes, prerendered builds, or `sitemap.xml`. Draft previews must enforce `noindex, nofollow` + authenticated access.
- **Media & Image Alt Manager**: Require descriptive `alt` text (or explicit `isDecorative: true`) and store intrinsic `width` / `height` on upload.
- **FAQ Manager**: Manage `id`, `question`, `answer`, `order`, `published`, and `page` association; frontend renders visible accordions and `FAQPage` JSON-LD from the exact same query.
- **Author & Publication Timestamps**: Automatically record authentic `published_at` on first publish and `updated_at` ONLY when meaningful content changes (used for `BlogPosting` dates and accurate `<lastmod>` in `sitemap.xml`).
- **Pre-Publish SEO Validation Gate**: Run `validateMetadataSet()` and `validateFaqRecords()` in the CMS before publishing to block empty titles, duplicate titles/descriptions, invalid canonicals, or `noindex` pages marked for sitemap inclusion.

## 3. Automatic Structured Data (No Raw JSON-LD Editing)

CMS administrators should **never** have to write raw JSON-LD manually. The frontend `generateStructuredData()` module automatically derives `Person`, `WebSite`, `WebPage`, `ProfilePage`, `BlogPosting`, `CreativeWork`, `Service`, `FAQPage`, and `BreadcrumbList` from verified content fields.

## 4. Publishing → Prerender & Sitemap Regeneration Flow

```text
CMS Publish / Update / Unpublish
  → Webhook triggers CI build or on-demand static rebuild
  → Fetch published Pages, Case Studies, Articles, FAQs from PostgreSQL/Supabase
  → Feed into existing route registry → resolveMetadata() + generateStructuredData()
  → Run scripts/prerender.mjs (regenerates static HTML + sitemap.xml + robots.txt)
  → Run scripts/validate-seo.mjs (blocks deploy if any SEO check fails)
  → Atomic deploy to Vercel / Netlify
```

## 5. Admin Route Security

- `/admin/*` and `/api/*` are already disallowed in `robots.txt`, **never** included in `sitemap.xml`, and must enforce real authentication + authorization + `X-Robots-Tag: noindex, nofollow` in Stage 2.
