# SEO Testing & Validation Guide

## Automated Commands

```powershell
# 1. Static analysis & TypeScript/React lint
npm run lint

# 2. Full production build + SSR bundle + HTML prerender (all 20 routes + 404)
npm run build

# 3. Automated technical SEO validation suite (unit fallback tests + dist/ HTML inspection)
npm run validate:seo
```

### Testing Production Canonicals & XML Sitemap Locally

Because local builds intentionally omit `VITE_SITE_URL` so fake canonicals are never committed, you can verify canonical URLs, `dist/sitemap.xml`, and `dist/robots.txt` locally with an ephemeral environment variable:

```powershell
$env:VITE_SITE_URL="https://example-domain.com"
npm run build
npm run validate:seo
Remove-Item Env:VITE_SITE_URL
```

*(Always run a clean `npm run build` afterward without temporary domains before committing or sharing `dist/`.)*

## What `scripts/validate-seo.mjs` Verifies

1. **Metadata Fallback Unit Tests**:
   - Missing `seo` object → uses content title template + plain-text excerpt fallback.
   - `null`, `undefined`, empty `""`, whitespace `"   "`, and corrupt `"undefined"` / `"[object Object]"` values → cleanly sanitized to global defaults.
   - Explicit `indexable: false` → preserved (`noindex, follow`) and excluded from sitemap.
   - Preview environment (`indexingEnabled: false`) → enforces `noindex, nofollow` and `Disallow: /` in `robots.txt`.
   - Canonical generator → strips `?utm_*` and `#fragments`, removes trailing slashes, rejects `localhost` and non-HTTPS URLs, and supports explicit overrides (`/cv → /about`).
   - FAQ filter → removes unpublished/empty records and sorts deterministically by `order`.
   - Sitemap XML → excludes `/cv` and `/404`, omits `<priority>` / `<changefreq>`, emits valid escaped `<loc>` entries.
2. **Prerendered HTML Audit (all 21 files in `dist/`)**:
   - Singleton `<title>`, `<meta name="description">`, `<meta name="robots">`, `og:image`, `og:image:alt`, `twitter:card`, and `<= 1` canonical tag.
   - Unique titles and descriptions across all 16 indexable routes.
   - Exactly one `<h1>` per page and zero skipped heading levels (`h1` → `h3`).
   - Semantic `<header>`, `<main>`, and `<footer>` landmarks on every route.
   - Every `<img>` has an `alt` attribute.
   - Valid JSON-LD `@graph` with `Person` + `WebSite`, zero duplicate `@id` values, zero disallowed schema types (`LocalBusiness`, `ProfessionalService`, `Offer`, `AggregateRating`).
   - `FAQPage` JSON-LD questions and answers match the visible homepage DOM 1:1.
   - `BreadcrumbList` JSON-LD uses sequential positions. Article metadata and structured data reference the built cover and the About profile.
   - Every internal `<a href="/...">` link resolves to an existing valid route (zero broken links).

## External Validation Tools (Run Post-Deployment)

Localhost cannot be crawled directly by Google or social platforms. After deploying to your live HTTPS domain, run:
- **Schema Markup Validator**: https://validator.schema.org/
- **Google Rich Results Test**: https://search.google.com/test/rich-results
- **Google Lighthouse** (Chrome DevTools → Mobile & Desktop): Verify Performance, Accessibility, Best Practices, and SEO.
- **LinkedIn Post Inspector & Facebook Sharing Debugger**: Verify `1200 × 630` Open Graph card preview.
- **HTTP Status Verification**: Confirm `200` on public pages, `301`/`308` on `/cv → /about`, and genuine `404` on `/nonexistent-test-url`.
