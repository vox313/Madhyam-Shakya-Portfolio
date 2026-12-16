# SEO Configuration & Fallback System

## Global Defaults (`src/config/site.ts`)

| Field | Default Value |
|---|---|
| Site / Brand Name | `Madhyam Shakya` |
| Full Professional Name | `Madhyam Bimal Shakya` |
| Job Title | `Digital Marketing Strategist` |
| Language / Locale | `en` / `en_US` |
| Title Template | `%s \| Madhyam Shakya` |
| Default Meta Title | `Madhyam Shakya \| Digital Marketing Strategist in Nepal` |
| Default Meta Description | `Madhyam Shakya is a Digital Marketing Strategist in Nepal, combining SEO, technology, brand strategy and business expertise to build stronger digital foundations.` |
| Default OG Title | `Madhyam Shakya — Digital Marketing Strategist` |
| Default OG Description | `Explore my work in digital strategy, SEO, brand positioning, technology and business growth.` |
| Default Social Image | `/social-preview.jpg` (`1200 × 630` JPEG, branded) |
| Verified Profile (`sameAs`) | `https://www.linkedin.com/in/madhyamshakya/` |

## Environment Variables (`.env.example`)

| Variable | Purpose | Production Requirement |
|---|---|---|
| `VITE_SITE_URL` | Preferred HTTPS production origin for canonicals, social metadata, and `sitemap.xml` | Optional override of the Vercel production domain and the portfolio's configured default |
| `VITE_INDEXING_ENABLED` | Set to `false` to disable indexing and sitemap generation on staging | Production defaults to enabled. Vercel previews always disable indexing. |
| `VITE_GSC_VERIFICATION` | Google Search Console HTML meta tag verification token | Optional override of the portfolio's verification tag |
| `VITE_BING_VERIFICATION` | Bing Webmaster Tools verification token (`msvalidate.01`) | Optional (only emitted if set) |
| `VITE_GA4_ID` | Google Analytics 4 Measurement ID | Optional — enable only after privacy/consent review |
| `VITE_GTM_ID` | Google Tag Manager container ID | Optional — enable only after privacy/consent review |
| `VITE_CONTACT_FORM_URL` | Override the submission endpoint (e.g. Formspree) | Optional. Production defaults to FormSubmit for the portfolio contact email. Development and Vercel previews default to an email draft. |
| `VITE_WHATSAPP_URL` | Optional WhatsApp chat URL | Optional |

## Deterministic Fallback Hierarchy (`src/lib/seo/resolveMetadata.ts`)

1. **Meta Title**: `seo.metaTitle` → `contentTitle` (with title template unless brand is already present) → `GLOBAL_SITE_CONFIG.defaultMetaTitle`.
2. **Meta Description**: `seo.metaDescription` → `contentSummary` → plain-text excerpt (≤155 chars, word-boundary trimmed) → `GLOBAL_SITE_CONFIG.defaultMetaDescription`.
3. **Open Graph Title / Description**: Explicit `ogTitle` / `ogDescription` → resolved meta title / description (or homepage OG defaults).
4. **Open Graph / Twitter Image**: Explicit `seo.ogImage` → `featuredImage` → `/social-preview.jpg` (resolved to absolute HTTPS URL when `VITE_SITE_URL` is configured).
5. **Canonical URL (`generateCanonicalUrl`)**: Valid explicit HTTPS or relative canonical override → production origin + normalized route path (no trailing slash except `/`, query params and `#fragments` stripped). Production builds resolve the origin from `VITE_SITE_URL`, then Vercel's production domain, then the portfolio's configured default.
6. **Indexability & Robots**:
   - `VITE_INDEXING_ENABLED=false` → always `noindex, nofollow` and `includeInSitemap=false`.
   - Explicit `seo.indexable === false` or `robotsOverride` containing `noindex` → preserved intentionally, never overridden by defaults.
   - Missing routes (`404`) and duplicate aliases (`/cv`) → `noindex, follow`, omitted from `sitemap.xml`.

## Null, Empty & Corrupt Input Sanitization

The resolver strips whitespace-only strings (`"   "`), `null`, `undefined`, and accidental stringified values (`"undefined"`, `"null"`, `"[object Object]"`), guaranteeing clean, valid tags on every route.
