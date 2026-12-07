import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { loadEnv } from 'vite';
import {
  generateLlmsTxt,
  generateRobotsTxt,
  generateSitemapXml,
  getPageMetadata,
  getSitemapEntries,
  normalizeProductionOrigin,
  publicPaths,
  renderPage,
  serializeJsonLd,
} from '../node_modules/.portfolio-prerender/entry-prerender.js';

const output = resolve('dist');
const template = await readFile(resolve(output, 'index.html'), 'utf8');
if (!template.includes('<div id="root"></div>')) {
  throw new Error('The production HTML is missing the React entry point.');
}

const fileEnv = loadEnv('production', process.cwd(), 'VITE_');
const rawSiteUrl = (process.env.VITE_SITE_URL ?? fileEnv.VITE_SITE_URL ?? '').trim();
const siteUrl = rawSiteUrl ? normalizeProductionOrigin(rawSiteUrl) : undefined;
if (rawSiteUrl && !siteUrl) {
  throw new Error(`VITE_SITE_URL ("${rawSiteUrl}") must be a valid public HTTPS origin (not localhost or HTTP).`);
}

const rawIndexing = (process.env.VITE_INDEXING_ENABLED ?? fileEnv.VITE_INDEXING_ENABLED ?? '').trim().toLowerCase();
const indexingEnabled = rawIndexing === 'false' || rawIndexing === '0' ? false : true;
const gscVerification = (process.env.VITE_GSC_VERIFICATION ?? fileEnv.VITE_GSC_VERIFICATION ?? '').trim();
const bingVerification = (process.env.VITE_BING_VERIFICATION ?? fileEnv.VITE_BING_VERIFICATION ?? '').trim();

const envOverrides = {
  siteUrl: siteUrl ?? '',
  indexingEnabled,
  gscVerification,
  bingVerification,
};

const escapeHtml = (text) =>
  String(text).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

const metaTag = (attribute, name, value) =>
  value !== undefined && value !== null && String(value).trim()
    ? `<meta ${attribute}="${name}" content="${escapeHtml(value)}">`
    : '';

for (const route of [...publicPaths, '/404']) {
  const metadata = getPageMetadata(route, envOverrides);
  const headTags = [
    `<title>${escapeHtml(metadata.metaTitle)}</title>`,
    metaTag('name', 'description', metadata.metaDescription),
    metaTag('name', 'robots', metadata.robots),
    metaTag('name', 'google-site-verification', gscVerification),
    metaTag('name', 'msvalidate.01', bingVerification),
    metaTag('property', 'og:site_name', metadata.siteName),
    metaTag('property', 'og:locale', metadata.locale),
    metaTag('property', 'og:type', metadata.ogType),
    metaTag('property', 'og:title', metadata.ogTitle),
    metaTag('property', 'og:description', metadata.ogDescription),
    metaTag('property', 'og:url', metadata.ogUrl),
    metaTag('property', 'og:image', metadata.ogImage),
    metaTag('property', 'og:image:alt', metadata.ogImageAlt),
    metaTag('property', 'og:image:width', metadata.ogImageWidth),
    metaTag('property', 'og:image:height', metadata.ogImageHeight),
    metaTag('property', 'article:section', metadata.article?.section),
    metaTag('property', 'article:author', metadata.article?.author),
    metaTag('property', 'article:published_time', metadata.article?.publishedTime),
    metaTag('property', 'article:modified_time', metadata.article?.modifiedTime),
    metaTag('name', 'twitter:card', metadata.twitterCard),
    metaTag('name', 'twitter:title', metadata.twitterTitle),
    metaTag('name', 'twitter:description', metadata.twitterDescription),
    metaTag('name', 'twitter:image', metadata.twitterImage),
    metaTag('name', 'twitter:image:alt', metadata.twitterImageAlt),
    metadata.canonicalUrl ? `<link rel="canonical" href="${escapeHtml(metadata.canonicalUrl)}">` : '',
    metadata.schema
      ? `<script id="route-schema" type="application/ld+json">${serializeJsonLd(metadata.schema)}</script>`
      : '',
  ]
    .filter(Boolean)
    .join('\n    ');

  const body = await renderPage(route);
  if (!body.includes('<h1') || /<template id="B:\d+">/.test(body)) {
    throw new Error(`Prerender for ${route} did not include a visible page body.`);
  }

  const html = template
    .replace(/<meta\s+name="description"[\s\S]*?\/>/, '')
    .replace(/<title>.*?<\/title>/, () => headTags)
    .replace('<div id="root"></div>', () => `<div id="root" data-prerendered>${body}</div>`);

  const target = resolve(output, route === '/404' ? '404.html' : `.${route}/index.html`);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, html);
}

// Always write environment-aware robots.txt and llms.txt into dist/
const robotsTxt = generateRobotsTxt({ siteUrl, indexingEnabled });
await writeFile(resolve(output, 'robots.txt'), robotsTxt);

const llmsTxt = generateLlmsTxt({ siteUrl });
await writeFile(resolve(output, 'llms.txt'), llmsTxt);

// Write sitemap.xml when an approved HTTPS production domain is configured and indexing is enabled
let sitemapCount = 0;
if (siteUrl && indexingEnabled) {
  const entries = getSitemapEntries(siteUrl, envOverrides);
  sitemapCount = entries.filter((entry) => entry.indexable && entry.includeInSitemap).length;
  const sitemapXml = generateSitemapXml(entries, siteUrl);
  if (sitemapXml) {
    await writeFile(resolve(output, 'sitemap.xml'), sitemapXml);
  }
}

console.log(
  `Prerendered ${publicPaths.length} public routes and a 404 page` +
    (siteUrl && indexingEnabled
      ? ` + sitemap.xml (${sitemapCount} URLs) for ${siteUrl}.`
      : ' (sitemap.xml skipped until HTTPS VITE_SITE_URL is configured).'),
);
