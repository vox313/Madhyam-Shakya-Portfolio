import type { FaqItem, ResolvedSEOMetadata, SEOValidationIssue } from '@/types/seo';

const FORBIDDEN_STRINGS = ['undefined', 'null', '[object Object]'];

/**
 * Validates a collection of resolved route metadata records for technical SEO compliance.
 * Designed for CI checks, build-time scripts, and future CMS pre-publish validation.
 */
export function validateMetadataSet(records: readonly ResolvedSEOMetadata[]): SEOValidationIssue[] {
  const issues: SEOValidationIssue[] = [];
  const seenTitles = new Map<string, string>();
  const seenDescriptions = new Map<string, string>();

  for (const record of records) {
    const route = record.path;

    // Empty or malformed title
    if (!record.metaTitle.trim()) {
      issues.push({ level: 'error', code: 'EMPTY_TITLE', route, message: 'Meta title is empty.' });
    } else if (FORBIDDEN_STRINGS.some((bad) => record.metaTitle.includes(bad))) {
      issues.push({ level: 'error', code: 'CORRUPT_TITLE', route, message: `Meta title contains invalid token: ${record.metaTitle}` });
    }

    // Empty or malformed description
    if (!record.metaDescription.trim()) {
      issues.push({ level: 'error', code: 'EMPTY_DESCRIPTION', route, message: 'Meta description is empty.' });
    } else if (FORBIDDEN_STRINGS.some((bad) => record.metaDescription.includes(bad))) {
      issues.push({ level: 'error', code: 'CORRUPT_DESCRIPTION', route, message: 'Meta description contains invalid token.' });
    }

    // Duplicate title / description across indexable routes
    if (record.indexable) {
      const normalizedTitle = record.metaTitle.trim().toLowerCase();
      if (seenTitles.has(normalizedTitle)) {
        issues.push({
          level: 'error',
          code: 'DUPLICATE_TITLE',
          route,
          message: `Duplicate meta title also used on ${seenTitles.get(normalizedTitle)}.`,
        });
      } else {
        seenTitles.set(normalizedTitle, route);
      }

      const normalizedDesc = record.metaDescription.trim().toLowerCase();
      if (seenDescriptions.has(normalizedDesc)) {
        issues.push({
          level: 'error',
          code: 'DUPLICATE_DESCRIPTION',
          route,
          message: `Duplicate meta description also used on ${seenDescriptions.get(normalizedDesc)}.`,
        });
      } else {
        seenDescriptions.set(normalizedDesc, route);
      }
    }

    // Noindex page marked for sitemap
    if (!record.indexable && record.includeInSitemap) {
      issues.push({
        level: 'error',
        code: 'NOINDEX_IN_SITEMAP',
        route,
        message: 'A non-indexable route cannot be marked includeInSitemap=true.',
      });
    }

    // Canonical sanity check when present
    if (record.canonicalUrl) {
      try {
        const parsed = new URL(record.canonicalUrl);
        if (parsed.protocol !== 'https:' || parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') {
          issues.push({
            level: 'error',
            code: 'INVALID_CANONICAL',
            route,
            message: `Invalid canonical URL: ${record.canonicalUrl}`,
          });
        }
      } catch {
        issues.push({
          level: 'error',
          code: 'INVALID_CANONICAL',
          route,
          message: `Unparseable canonical URL: ${record.canonicalUrl}`,
        });
      }
    }

    // JSON-LD entity consistency check
    if (record.schema) {
      const graph = (record.schema['@graph'] as Array<Record<string, unknown>> | undefined) ?? [];
      const seenIds = new Set<string>();
      for (const node of graph) {
        const id = typeof node['@id'] === 'string' ? node['@id'] : undefined;
        if (id) {
          if (seenIds.has(id)) {
            issues.push({
              level: 'error',
              code: 'DUPLICATE_SCHEMA_ID',
              route,
              message: `Duplicate JSON-LD @id "${id}" in @graph.`,
            });
          }
          seenIds.add(id);
        }
        const type = node['@type'];
        if (type === 'LocalBusiness' || type === 'ProfessionalService' || type === 'Offer' || type === 'AggregateRating') {
          issues.push({
            level: 'error',
            code: 'DISALLOWED_SCHEMA_TYPE',
            route,
            message: `Disallowed schema type "${String(type)}" for personal brand portfolio.`,
          });
        }
      }
    }
  }

  return issues;
}

/**
 * Validates FAQ records for CMS integrity (missing IDs, empty questions/answers, duplicate IDs).
 */
export function validateFaqRecords(faqs: readonly FaqItem[]): SEOValidationIssue[] {
  const issues: SEOValidationIssue[] = [];
  const ids = new Set<string>();
  for (const faq of faqs) {
    if (!faq.id?.trim()) {
      issues.push({ level: 'error', code: 'FAQ_MISSING_ID', route: faq.page ?? '/', message: 'FAQ record is missing a stable ID.' });
    } else if (ids.has(faq.id)) {
      issues.push({ level: 'error', code: 'FAQ_DUPLICATE_ID', route: faq.page ?? '/', message: `Duplicate FAQ ID "${faq.id}".` });
    } else {
      ids.add(faq.id);
    }

    if (faq.published && (!faq.question?.trim() || !faq.answer?.trim())) {
      issues.push({
        level: 'error',
        code: 'FAQ_EMPTY_PUBLISHED',
        route: faq.page ?? '/',
        message: `Published FAQ "${faq.id}" has empty question or answer.`,
      });
    }
  }
  return issues;
}
