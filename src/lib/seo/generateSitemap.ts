import type { SitemapEntry } from '@/types/seo';
import { generateCanonicalUrl, normalizeProductionOrigin } from './generateCanonical';

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2}))?$/;

export function escapeXml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char] ?? char
  ));
}

/**
 * Generates a Google Search Central–compliant XML sitemap.
 * - Includes ONLY indexable, canonical, sitemap-eligible routes.
 * - Emits <loc> and (only when accurately provided) <lastmod>.
 * - Intentionally omits <priority> and <changefreq> (ignored by Google).
 */
export function generateSitemapXml(entries: readonly SitemapEntry[], siteUrl?: string | null): string | null {
  const origin = normalizeProductionOrigin(siteUrl);
  if (!origin) return null;

  const seen = new Set<string>();
  const urlBlocks: string[] = [];

  for (const entry of entries) {
    if (!entry.indexable || !entry.includeInSitemap) continue;
    const loc: string | undefined = entry.canonicalUrl ?? generateCanonicalUrl(entry.path, origin);
    if (!loc || !loc.startsWith(`${origin}/`) || seen.has(loc)) continue;
    seen.add(loc);

    const lines = ['  <url>', `    <loc>${escapeXml(loc)}</loc>`];
    const lastMod = entry.lastModified?.trim();
    if (lastMod && ISO_DATE_PATTERN.test(lastMod)) {
      lines.push(`    <lastmod>${escapeXml(lastMod)}</lastmod>`);
    }
    lines.push('  </url>');
    urlBlocks.push(lines.join('\n'));
  }

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urlBlocks,
    '</urlset>',
    '',
  ].join('\n');
}

/**
 * Environment-aware robots.txt generator.
 * - Production (indexingEnabled=true + valid HTTPS siteUrl): Allows crawling and declares Sitemap.
 * - Preview/Staging (indexingEnabled=false): Disallows crawling to discourage unintended discovery.
 */
export function generateRobotsTxt(options: {
  siteUrl?: string | null;
  indexingEnabled?: boolean;
}): string {
  const indexingEnabled = options.indexingEnabled ?? true;
  if (!indexingEnabled) {
    return [
      '# Non-production / preview environment',
      'User-agent: *',
      'Disallow: /',
      '',
    ].join('\n');
  }

  const origin = normalizeProductionOrigin(options.siteUrl);
  const lines = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin/',
    'Disallow: /api/',
  ];
  if (origin) {
    lines.push('', `Sitemap: ${origin}/sitemap.xml`);
  }
  lines.push('');
  return lines.join('\n');
}
