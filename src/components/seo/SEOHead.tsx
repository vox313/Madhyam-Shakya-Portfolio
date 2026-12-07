import { useEffect } from 'react';
import { getSEOEnvironment } from '@/config/site';
import { serializeJsonLd } from '@/lib/seo/generateStructuredData';
import type { ResolvedSEOMetadata } from '@/types/seo';

function upsertMeta(attribute: 'name' | 'property', key: string, value?: string | number) {
  const existing = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  const text = value === undefined || value === null ? '' : String(value).trim();
  if (!text) {
    existing?.remove();
    return;
  }
  const tag = existing ?? document.createElement('meta');
  tag.setAttribute(attribute, key);
  tag.content = text;
  if (!existing) document.head.append(tag);
}

/**
 * Centralized React head manager.
 * Synchronizes singleton <title>, <meta>, <link rel="canonical">, verification tags,
 * and JSON-LD <script> on client-side route transitions, ensuring stale tags from
 * previous routes never persist.
 */
export function SEOHead({ metadata }: { metadata: ResolvedSEOMetadata }) {
  useEffect(() => {
    const env = getSEOEnvironment();

    document.documentElement.lang = metadata.language;
    document.title = metadata.metaTitle;

    // Core SEO & Indexing
    upsertMeta('name', 'description', metadata.metaDescription);
    upsertMeta('name', 'robots', metadata.robots);

    // Search engine verification tokens (only emitted when configured via env)
    upsertMeta('name', 'google-site-verification', env.gscVerification || undefined);
    upsertMeta('name', 'msvalidate.01', env.bingVerification || undefined);

    // Open Graph
    upsertMeta('property', 'og:site_name', metadata.siteName);
    upsertMeta('property', 'og:locale', metadata.locale);
    upsertMeta('property', 'og:type', metadata.ogType);
    upsertMeta('property', 'og:title', metadata.ogTitle);
    upsertMeta('property', 'og:description', metadata.ogDescription);
    upsertMeta('property', 'og:url', metadata.ogUrl);
    upsertMeta('property', 'og:image', metadata.ogImage);
    upsertMeta('property', 'og:image:alt', metadata.ogImageAlt);
    upsertMeta('property', 'og:image:width', metadata.ogImageWidth);
    upsertMeta('property', 'og:image:height', metadata.ogImageHeight);

    // Article-specific Open Graph properties (cleaned up when navigating away from articles)
    upsertMeta('property', 'article:section', metadata.article?.section);
    upsertMeta('property', 'article:author', metadata.article?.author);
    upsertMeta('property', 'article:published_time', metadata.article?.publishedTime);
    upsertMeta('property', 'article:modified_time', metadata.article?.modifiedTime);

    // Twitter / X
    upsertMeta('name', 'twitter:card', metadata.twitterCard);
    upsertMeta('name', 'twitter:title', metadata.twitterTitle);
    upsertMeta('name', 'twitter:description', metadata.twitterDescription);
    upsertMeta('name', 'twitter:image', metadata.twitterImage);
    upsertMeta('name', 'twitter:image:alt', metadata.twitterImageAlt);

    // Canonical link (singleton)
    const canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (metadata.canonicalUrl) {
      const link = canonical ?? document.createElement('link');
      link.rel = 'canonical';
      link.href = metadata.canonicalUrl;
      if (!canonical) document.head.append(link);
    } else {
      canonical?.remove();
    }

    // JSON-LD Structured Data (singleton)
    const existingSchema = document.getElementById('route-schema');
    if (metadata.schema) {
      const script = existingSchema ?? document.createElement('script');
      script.id = 'route-schema';
      script.setAttribute('type', 'application/ld+json');
      script.textContent = serializeJsonLd(metadata.schema);
      if (!existingSchema) document.head.append(script);
    } else {
      existingSchema?.remove();
    }
  }, [metadata]);

  return null;
}
