# JSON-LD Structured Data Specification

All JSON-LD is generated programmatically from verified content models in `src/lib/seo/generateStructuredData.ts`, serialized with XSS-safe character escaping (`serializeJsonLd`), and connected via stable `@graph` entity identifiers (`#person`, `#website`, `#webpage`, `#primaryimage`, `#breadcrumb`, `#faq`, `#article`, `#case-study`, `#service`).

## Core Entity Relationships

- **`Person` (`#person`)**: Represents `Madhyam Shakya` (`alternateName: "Madhyam Bimal Shakya"`), `jobTitle: "Digital Marketing Strategist"`, `email`, verified LinkedIn `sameAs`, `knowsAbout`, and city/country `homeLocation` (`Lalitpur, NP`). Personal phone numbers and residential street addresses are intentionally excluded from structured data.
- **`WebSite` (`#website`)**: Connected to `#person` as `publisher` and `author` with `inLanguage: "en"`. No `SearchAction` is emitted because the site does not have an on-site search endpoint.
- **`WebPage` (`#webpage`)** (or subtype `ProfilePage`, `CollectionPage`, `ContactPage`): Present on every indexable route, referencing `isPartOf: #website`, `about: #person`, and `primaryImageOfPage: #primaryimage`.

## Route-to-Schema Matrix

| Route | Schema Types in `@graph` | Notes |
|---|---|---|
| `/` | `Person`, `WebSite`, `ImageObject`, `WebPage`, `FAQPage` | `FAQPage` strictly mirrors the 5 visible published `HOME_FAQS` records. *(Note: Google discontinued FAQ rich results in May 2026; `FAQPage` is retained purely as valid semantic Schema.org markup, not for rich-result eligibility.)* |
| `/about` | `Person`, `WebSite`, `ImageObject`, `ProfilePage`, `BreadcrumbList` | `ProfilePage.mainEntity` references `#person` per Google Search Central ProfilePage guidance. |
| `/work` | `Person`, `WebSite`, `ImageObject`, `CollectionPage`, `BreadcrumbList` | Portfolio showcase index. |
| `/work/:slug` | `Person`, `WebSite`, `ImageObject`, `WebPage`, `BreadcrumbList`, `CreativeWork` | Authentic qualitative case study markup; no fabricated metrics or reviews. |
| `/services` | `Person`, `WebSite`, `ImageObject`, `CollectionPage`, `BreadcrumbList`, `ItemList` (`Service`) | Lists individual personal `Service` entries without `LocalBusiness` or `Offer`. |
| `/services/:slug` | `Person`, `WebSite`, `ImageObject`, `WebPage`, `BreadcrumbList`, `Service` | Connects `provider` to `#person`. |
| `/blogs` | `Person`, `WebSite`, `ImageObject`, `CollectionPage`, `BreadcrumbList`, `Blog` | Editorial blog index. |
| `/blogs/category/:slug` | `Person`, `WebSite`, `ImageObject`, `CollectionPage`, `BreadcrumbList` | Category archive. |
| `/blogs/:slug` | `Person`, `WebSite`, `ImageObject`, `WebPage`, `BreadcrumbList`, `BlogPosting` | Includes `headline`, `description`, `articleSection`, `wordCount`, `author`, `publisher`, `image`. Dates (`datePublished`/`dateModified`) are omitted until verified dates are stored in CMS. |
| `/contact`, `/book-audit` | `Person`, `WebSite`, `ImageObject`, `ContactPage`, `BreadcrumbList` | `ContactPage.mainEntity` references `#person`. |
| `/404` | None | `noindex, follow`; no misleading structured data emitted. |

## Intentionally Excluded Schema Types

Because this website represents an **individual personal professional brand** (not a registered storefront, e-commerce catalog, or agency company), the following schemas are explicitly blocked and enforced by `validateMetadataSet`:
- `LocalBusiness` / `ProfessionalService`
- `Organization` (unlaunched company)
- `Product` / `Offer`
- `AggregateRating` / `Review`
- `JobPosting` / `Event`

## Validation vs. Rich Result Eligibility

- **Schema.org Validity**: Tested programmatically in `scripts/validate-seo.mjs` and ready for live verification at `https://validator.schema.org/` after production deployment.
- **Google Rich Results Eligibility**: Distinct from Schema.org validity. Eligible features on this portfolio after deployment include `ProfilePage`, `BreadcrumbList`, and `BlogPosting` (once verified publication dates are added). `FAQPage` is valid semantic markup only and does not guarantee Google FAQ rich results.
