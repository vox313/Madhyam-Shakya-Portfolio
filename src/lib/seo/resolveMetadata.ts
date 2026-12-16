import { GLOBAL_SITE_CONFIG, getSEOEnvironment } from '@/config/site';
import type { MetadataResolutionInput, OpenGraphType, ResolvedSEOMetadata, SEOEnvironment } from '@/types/seo';
import { generateCanonicalUrl, normalizeRoutePath, resolveAbsoluteAssetUrl } from './generateCanonical';

function cleanString(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.replace(/\s+/g, ' ').trim();
  if (!trimmed || trimmed === 'undefined' || trimmed === 'null' || trimmed === '[object Object]') {
    return undefined;
  }
  return trimmed;
}

function summarizePlainText(text: string | null | undefined, maxLength = 155): string | undefined {
  const cleaned = cleanString(text);
  if (!cleaned) return undefined;
  if (cleaned.length <= maxLength) return cleaned;
  const sliced = cleaned.slice(0, maxLength - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}

function applyTitleTemplate(title: string): string {
  const brand = GLOBAL_SITE_CONFIG.publicBrandName;
  if (title.toLowerCase().includes(brand.toLowerCase())) return title;
  return GLOBAL_SITE_CONFIG.titleTemplate.replace('%s', title);
}

/**
 * Resolves complete, validated, fallback-safe SEO metadata for any route or CMS record.
 *
 * Fallback hierarchy:
 * - metaTitle: explicit seo.metaTitle -> contentTitle + template -> GLOBAL defaultMetaTitle
 * - metaDescription: explicit seo.metaDescription -> contentSummary -> plainText excerpt -> GLOBAL defaultMetaDescription
 * - ogTitle: explicit seo.ogTitle -> resolved metaTitle (or defaultOgTitle on home fallback)
 * - ogDescription: explicit seo.ogDescription -> resolved metaDescription (or defaultOgDescription on home fallback)
 * - ogImage: explicit seo.ogImage -> featuredImage -> GLOBAL defaultSocialImage
 * - robots: explicit seo.robotsOverride -> indexable=false => 'noindex, follow' -> env indexingEnabled=false => 'noindex, nofollow' -> 'index, follow'
 */
export function resolveMetadata(
  input: MetadataResolutionInput,
  envOverrides?: Partial<SEOEnvironment>,
): ResolvedSEOMetadata {
  const env = getSEOEnvironment(envOverrides);
  const normalizedPath = normalizeRoutePath(input.path);
  const found = input.found ?? true;
  const seo = input.seo ?? {};

  // 1. Meta Title
  const explicitTitle = cleanString(seo.metaTitle);
  const contentTitle = cleanString(input.contentTitle);
  const metaTitle =
    explicitTitle ??
    (contentTitle ? (input.isHome ? contentTitle : applyTitleTemplate(contentTitle)) : GLOBAL_SITE_CONFIG.defaultMetaTitle);

  // 2. Meta Description
  const metaDescription =
    cleanString(seo.metaDescription) ??
    cleanString(input.contentSummary) ??
    summarizePlainText(input.contentPlainText) ??
    GLOBAL_SITE_CONFIG.defaultMetaDescription;

  // 3. Indexability & Robots (explicit noindex is NEVER overridden)
  const explicitRobots = cleanString(seo.robotsOverride);
  const explicitNoindex =
    seo.indexable === false ||
    (explicitRobots ? /\bnoindex\b/i.test(explicitRobots) : false);
  const indexable = found && env.indexingEnabled && !explicitNoindex;

  let robots: string;
  if (!env.indexingEnabled) {
    robots = 'noindex, nofollow';
  } else if (explicitRobots) {
    robots = explicitRobots;
  } else if (!found || explicitNoindex) {
    robots = 'noindex, follow';
  } else {
    robots = 'index, follow';
  }

  // 4. Canonical URL (only emitted for found routes when a valid HTTPS production origin exists)
  const canonicalUrl = found
    ? generateCanonicalUrl(normalizedPath, env.siteUrl, cleanString(seo.canonicalUrl))
    : undefined;

  // 5. Open Graph & Social Sharing
  const ogType: OpenGraphType =
    seo.ogType === 'article' || seo.ogType === 'profile' || seo.ogType === 'website'
      ? seo.ogType
      : input.article
        ? 'article'
        : 'website';

  const ogTitle =
    cleanString(seo.ogTitle) ??
    (input.isHome && !explicitTitle ? GLOBAL_SITE_CONFIG.defaultOgTitle : metaTitle);

  const ogDescription =
    cleanString(seo.ogDescription) ??
    (input.isHome && !cleanString(seo.metaDescription) ? GLOBAL_SITE_CONFIG.defaultOgDescription : metaDescription);

  const explicitOgImage = cleanString(seo.ogImage);
  const featuredImage = cleanString(input.featuredImage);
  const chosenImageSource = explicitOgImage ?? featuredImage ?? GLOBAL_SITE_CONFIG.defaultSocialImage.path;
  const usingDefaultImage = !explicitOgImage && !featuredImage;
  const ogImage = resolveAbsoluteAssetUrl(chosenImageSource, env.siteUrl, GLOBAL_SITE_CONFIG.defaultSocialImage.path);

  const ogImageAlt =
    cleanString(seo.ogImageAlt) ??
    cleanString(input.featuredImageAlt) ??
    (usingDefaultImage ? GLOBAL_SITE_CONFIG.defaultSocialImage.alt : metaTitle);

  const ogImageWidth =
    seo.ogImageWidth ??
    (explicitOgImage ? undefined : featuredImage ? (input.featuredImageWidth ?? undefined) : GLOBAL_SITE_CONFIG.defaultSocialImage.width);

  const ogImageHeight =
    seo.ogImageHeight ??
    (explicitOgImage ? undefined : featuredImage ? (input.featuredImageHeight ?? undefined) : GLOBAL_SITE_CONFIG.defaultSocialImage.height);

  // 6. Twitter / X metadata
  const twitterCard = seo.twitterCard ?? 'summary_large_image';
  const twitterTitle = cleanString(seo.twitterTitle) ?? ogTitle;
  const twitterDescription = cleanString(seo.twitterDescription) ?? ogDescription;
  const twitterImage = resolveAbsoluteAssetUrl(
    cleanString(seo.twitterImage) ?? chosenImageSource,
    env.siteUrl,
    GLOBAL_SITE_CONFIG.defaultSocialImage.path,
  );
  const twitterImageAlt = cleanString(seo.twitterImageAlt) ?? ogImageAlt;

  // 7. Sitemap inclusion (explicitly excluded if not found or not indexable)
  const includeInSitemap = indexable && seo.includeInSitemap !== false;

  // 8. Article metadata (only populated when genuine values exist)
  const articleMeta = input.article
    ? {
        section: cleanString(input.article.section),
        author: cleanString(input.article.authorName) ?? GLOBAL_SITE_CONFIG.fullName,
        authorUrl: cleanString(input.article.authorUrl),
        publishedTime: cleanString(input.article.publishedTime ?? seo.publishedAt),
        modifiedTime: cleanString(input.article.modifiedTime ?? seo.lastModified),
      }
    : undefined;

  return {
    path: normalizedPath,
    found,
    metaTitle,
    metaDescription,
    canonicalUrl,
    robots,
    indexable,
    includeInSitemap,
    lastModified: cleanString(seo.lastModified),
    siteName: GLOBAL_SITE_CONFIG.siteName,
    locale: GLOBAL_SITE_CONFIG.locale,
    language: GLOBAL_SITE_CONFIG.language,
    ogTitle,
    ogDescription,
    ogType,
    ogUrl: canonicalUrl,
    ogImage,
    ogImageAlt,
    ogImageWidth,
    ogImageHeight,
    twitterCard,
    twitterTitle,
    twitterDescription,
    twitterImage,
    twitterImageAlt,
    article: articleMeta,
    breadcrumbs: input.breadcrumbs ?? [],
    schema: input.structuredData ?? undefined,
  };
}
