import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import {
  filterValidFaqs,
  generateCanonicalUrl,
  generateLlmsTxt,
  generateRobotsTxt,
  generateSitemapXml,
  getPageMetadata,
  getSEOEnvironment,
  getSitemapEntries,
  HOME_FAQS,
  publicPaths,
  resolveMetadata,
  validateFaqRecords,
  validateMetadataSet,
} from '../node_modules/.portfolio-prerender/entry-prerender.js';

const failures = [];
const passes = [];

function assert(condition, label, detail = '') {
  if (condition) {
    passes.push(label);
  } else {
    failures.push(`${label}${detail ? ` — ${detail}` : ''}`);
  }
}

function decodeHtmlEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'");
}

// ============================================================================
// 1. UNIT TESTS: FALLBACKS, NULL/EMPTY HANDLING, CANONICALS, FAQS & SITEMAP
// ============================================================================
const prodEnv = { siteUrl: 'https://madhyamshakya.com', indexingEnabled: true };

// Missing SEO object
const missingSeo = resolveMetadata({ path: '/test-missing', contentTitle: 'Sample Title', contentPlainText: 'Plain text summary for testing.' }, prodEnv);
assert(missingSeo.metaTitle === 'Sample Title | Madhyam Shakya', 'Fallback: missing seo object uses title template');
assert(missingSeo.metaDescription === 'Plain text summary for testing.', 'Fallback: missing description falls back to plain text');
assert(missingSeo.canonicalUrl === 'https://madhyamshakya.com/test-missing', 'Canonical: generated from prod origin');

// Null / empty / whitespace-only / corrupt fields
const dirtySeo = resolveMetadata(
  {
    path: '/test-dirty/',
    seo: {
      metaTitle: '   ',
      metaDescription: null,
      ogTitle: 'undefined',
      ogDescription: '[object Object]',
      ogImage: '',
      canonicalUrl: '   ',
    },
    contentTitle: null,
    contentSummary: '   ',
  },
  prodEnv,
);
assert(dirtySeo.metaTitle.includes('Madhyam Shakya') && !dirtySeo.metaTitle.includes('undefined'), 'Fallback: whitespace/null title falls back to global default');
assert(dirtySeo.metaDescription.length > 40 && !dirtySeo.metaDescription.includes('null'), 'Fallback: null description falls back to global default');
assert(!dirtySeo.ogTitle.includes('undefined') && !dirtySeo.ogDescription.includes('[object Object]'), 'Fallback: corrupt OG tokens sanitized');
assert(dirtySeo.ogImage === 'https://madhyamshakya.com/social-preview.jpg', 'Fallback: empty ogImage falls back to absolute default social image');
assert(dirtySeo.canonicalUrl === 'https://madhyamshakya.com/test-dirty', 'Canonical: strips trailing slash consistently');

// Explicit noindex preservation
const noindexRecord = resolveMetadata(
  { path: '/draft-post', contentTitle: 'Draft', seo: { indexable: false } },
  prodEnv,
);
assert(noindexRecord.indexable === false && noindexRecord.robots === 'noindex, follow', 'Indexing: explicit indexable=false preserved');
assert(noindexRecord.includeInSitemap === false, 'Sitemap: noindex record excluded from sitemap');

// Preview environment indexing guard
const previewRecord = resolveMetadata(
  { path: '/', isHome: true },
  { siteUrl: 'https://preview.example.com', indexingEnabled: false },
);
assert(previewRecord.robots === 'noindex, nofollow' && previewRecord.indexable === false, 'Indexing: preview environment forces noindex, nofollow');
assert(generateRobotsTxt({ siteUrl: 'https://preview.example.com', indexingEnabled: false }).includes('Disallow: /'), 'Robots: preview environment emits Disallow: /');

// Canonical URL edge cases
assert(generateCanonicalUrl('/work?utm_source=linkedin#top', 'https://madhyamshakya.com') === 'https://madhyamshakya.com/work', 'Canonical: strips query params and hash fragments');
assert(generateCanonicalUrl('/work', 'http://localhost:5173') === undefined, 'Canonical: rejects localhost');
assert(generateCanonicalUrl('/work', 'http://madhyamshakya.com') === undefined, 'Canonical: rejects non-HTTPS origin');
assert(generateCanonicalUrl('/work', '') === undefined, 'Canonical: omits canonical when VITE_SITE_URL is unset');
assert(generateCanonicalUrl('/cv', 'https://madhyamshakya.com', '/about') === 'https://madhyamshakya.com/about', 'Canonical: explicit override /cv -> /about works');

// FAQ filtering & validation
const faqFiltered = filterValidFaqs([
  { id: 'b', order: 2, published: true, question: 'Second?', answer: 'Yes.' },
  { id: 'draft', order: 1, published: false, question: 'Hidden?', answer: 'No.' },
  { id: 'empty', order: 3, published: true, question: '   ', answer: 'Empty Q' },
  { id: 'a', order: 1, published: true, question: 'First?', answer: 'Alpha.' },
]);
assert(faqFiltered.length === 2 && faqFiltered[0].id === 'a' && faqFiltered[1].id === 'b', 'FAQ: filters unpublished/empty records and sorts by order');
assert(validateFaqRecords(HOME_FAQS).length === 0, 'FAQ: production HOME_FAQS records pass validation');

// Metadata set validation across all public routes (simulated production origin)
const allResolved = publicPaths.map((p) => getPageMetadata(p, prodEnv));
const metaIssues = validateMetadataSet(allResolved);
assert(metaIssues.length === 0, 'Metadata Set: zero validation errors across all public routes', metaIssues.map((i) => `${i.route}:${i.code}`).join(', '));

// Sitemap XML compliance test
const sitemapEntries = getSitemapEntries(prodEnv.siteUrl, prodEnv);
const sampleSitemap = generateSitemapXml(sitemapEntries, prodEnv.siteUrl);
assert(Boolean(sampleSitemap), 'Sitemap: generates XML when production HTTPS origin is configured');
assert(!sampleSitemap.includes('/cv<'), 'Sitemap: excludes non-canonical /cv alias');
assert(!sampleSitemap.includes('/blogs/category/'), 'Sitemap: excludes single-article category filters');
assert(!sampleSitemap.includes('/404'), 'Sitemap: excludes 404 route');
assert(!sampleSitemap.includes('<priority>') && !sampleSitemap.includes('<changefreq>'), 'Sitemap: omits obsolete <priority> and <changefreq> tags');
assert(sampleSitemap.includes('<loc>https://madhyamshakya.com/</loc>'), 'Sitemap: contains canonical homepage loc');
const offsiteSitemap = generateSitemapXml([
  { path: '/offsite', canonicalUrl: 'https://madhyamshakya.com.example.org/offsite', indexable: true, includeInSitemap: true },
], prodEnv.siteUrl);
assert(!offsiteSitemap.includes('<loc>'), 'Sitemap: excludes a different hostname with the same prefix');

// llms.txt compliance tests
const llmsProd = generateLlmsTxt({ siteUrl: prodEnv.siteUrl });
assert(llmsProd.startsWith('# Madhyam Shakya'), 'llms.txt: starts with H1 site/brand heading');
assert(llmsProd.includes('\n> '), 'llms.txt: includes llmstxt.org blockquote summary');
assert(llmsProd.includes('https://madhyamshakya.com/services/seo'), 'llms.txt: expands full canonical URLs when siteUrl is configured');
assert(llmsProd.includes('https://madhyamshakya.com/sitemap.xml'), 'llms.txt: includes sitemap link when siteUrl is configured');
const llmsLocal = generateLlmsTxt();
assert(llmsLocal.includes('(/services/seo)') && !llmsLocal.includes('undefined'), 'llms.txt: uses clean root-relative URLs when siteUrl is unset');

// ============================================================================
// 2. PRERENDERED DIST/ HTML & INTERNAL LINK INSPECTION
// ============================================================================
const distDir = resolve('dist');
assert(existsSync(distDir), 'Build: dist/ directory exists');
const distLlmsPath = resolve(distDir, 'llms.txt');
assert(existsSync(distLlmsPath), 'Build: dist/llms.txt exists');
if (existsSync(distLlmsPath)) {
  const distLlms = await readFile(distLlmsPath, 'utf8');
  assert(
    distLlms.startsWith('# Madhyam Shakya') &&
      distLlms.includes('## Services') &&
      distLlms.includes('## Case Studies') &&
      distLlms.includes('## Articles & Guides'),
    'Build: dist/llms.txt has required llmstxt.org sections',
  );
}

const validRouteSet = new Set(publicPaths);
const seenHtmlTitles = new Map();
const seenHtmlDescs = new Map();
const buildEnv = getSEOEnvironment();
const expectedSitemap = buildEnv.indexingEnabled
  ? generateSitemapXml(getSitemapEntries(buildEnv.siteUrl, buildEnv), buildEnv.siteUrl)
  : undefined;
const distSitemap = resolve(distDir, 'sitemap.xml');
assert(
  expectedSitemap
    ? existsSync(distSitemap) && await readFile(distSitemap, 'utf8') === expectedSitemap
    : !existsSync(distSitemap),
  'Build: sitemap matches the canonical, indexable routes',
);
const distRobots = await readFile(resolve(distDir, 'robots.txt'), 'utf8');
assert(distRobots === generateRobotsTxt(buildEnv), 'Build: robots.txt matches indexing and sitemap settings');
const verificationFile = 'google48f063d80ab0b4cf.html';
const builtVerificationFile = resolve(distDir, verificationFile);
assert(
  existsSync(builtVerificationFile) &&
    (await readFile(builtVerificationFile)).equals(await readFile(resolve('public', verificationFile))),
  'Build: Google verification file is copied unchanged to the root',
);

for (const route of [...publicPaths, '/404']) {
  const filePath = resolve(distDir, route === '/404' ? '404.html' : `.${route}/index.html`);
  assert(existsSync(filePath), `Prerender exists: ${route}`);
  if (!existsSync(filePath)) continue;

  const html = await readFile(filePath, 'utf8');
  const headMatch = html.match(/<head>([\s\S]*?)<\/head>/i);
  const head = headMatch ? headMatch[1] : '';

  // Singleton head tags
  const titles = [...head.matchAll(/<title>([\s\S]*?)<\/title>/gi)];
  const descs = [...head.matchAll(/<meta\s+name="description"\s+content="([^"]*)"/gi)];
  const robotsMatches = [...head.matchAll(/<meta\s+name="robots"\s+content="([^"]*)"/gi)];
  const canonicals = [...head.matchAll(/<link\s+rel="canonical"\s+href="([^"]*)"/gi)];
  const ogImages = [...head.matchAll(/<meta\s+property="og:image"\s+content="([^"]*)"/gi)];
  const ogImageAlts = [...head.matchAll(/<meta\s+property="og:image:alt"\s+content="([^"]*)"/gi)];
  const twitterCards = [...head.matchAll(/<meta\s+name="twitter:card"\s+content="([^"]*)"/gi)];

  assert(titles.length === 1 && titles[0][1].trim().length > 0, `HTML <title> singleton on ${route}`);
  assert(descs.length === 1 && descs[0][1].trim().length > 0, `HTML description singleton on ${route}`);
  assert(robotsMatches.length === 1, `HTML robots singleton on ${route}`);
  const expectedMetadata = getPageMetadata(route, buildEnv);
  assert(
    canonicals.length === (expectedMetadata.canonicalUrl ? 1 : 0) &&
      (!expectedMetadata.canonicalUrl || canonicals[0]?.[1] === expectedMetadata.canonicalUrl),
    `HTML canonical matches route on ${route}`,
  );
  if (route === '/') {
    const verification = [...head.matchAll(/<meta\s+name="google-site-verification"\s+content="([^"]*)"/gi)];
    assert(
      verification.length === 1 && decodeHtmlEntities(verification[0][1]) === buildEnv.gscVerification,
      'Build: homepage HTML includes the Google verification tag',
    );
  }
  assert(ogImages.length === 1 && ogImageAlts.length === 1, `HTML Open Graph image & alt present on ${route}`);
  assert(twitterCards.length === 1, `HTML Twitter card present on ${route}`);
  assert(!/\b(undefined|null|\[object Object\])\b/.test(head), `HTML <head> free of corrupt tokens on ${route}`);

  // Uniqueness for indexable routes
  const robotsVal = robotsMatches[0]?.[1] ?? '';
  const isIndexable = robotsVal.includes('index') && !robotsVal.includes('noindex');
  if (!buildEnv.indexingEnabled || route === '/404' || route === '/cv' || route.startsWith('/blogs/category/')) {
    assert(robotsVal.includes('noindex'), `Non-indexable route ${route} has noindex`);
  } else {
    assert(isIndexable, `Public route allows indexing: ${route}`);
    if (!titles[0] || !descs[0]) continue;
    const tKey = titles[0][1].trim().toLowerCase();
    const dKey = descs[0][1].trim().toLowerCase();
    assert(!seenHtmlTitles.has(tKey), `Unique HTML title on ${route}`, `duplicate of ${seenHtmlTitles.get(tKey)}`);
    assert(!seenHtmlDescs.has(dKey), `Unique HTML description on ${route}`, `duplicate of ${seenHtmlDescs.get(dKey)}`);
    seenHtmlTitles.set(tKey, route);
    seenHtmlDescs.set(dKey, route);
  }

  // Semantic HTML landmarks & heading hierarchy
  const h1Matches = [...html.matchAll(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi)];
  assert(h1Matches.length === 1, `Exactly one <h1> on ${route}`, `found ${h1Matches.length}`);
  assert(html.includes('<header') && html.includes('<main') && html.includes('<footer'), `Semantic landmarks present on ${route}`);

  const headingLevels = [...html.matchAll(/<h([1-6])\b/gi)].map((m) => Number(m[1]));
  let skippedLevel = false;
  for (let i = 1; i < headingLevels.length; i++) {
    if (headingLevels[i] - headingLevels[i - 1] > 1) {
      skippedLevel = true;
      break;
    }
  }
  assert(!skippedLevel, `Logical heading hierarchy (no skipped levels) on ${route}`);

  // Image alt attributes (every rendered image must have non-empty descriptive alt text)
  const imgs = [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0]);
  const missingAlt = imgs.filter((tag) => !/\balt="[^"]+"/i.test(tag));
  assert(missingAlt.length === 0, `All <img> tags have non-empty alt text on ${route}`, `missing=${missingAlt.length}`);

  // JSON-LD validation + FAQ/Breadcrumb DOM sync
  const schemaMatch = html.match(/<script id="route-schema" type="application\/ld\+json">([\s\S]*?)<\/script>/i);
  if (route !== '/404') {
    assert(Boolean(schemaMatch), `JSON-LD present on ${route}`);
    if (schemaMatch) {
      let parsed;
      try {
        parsed = JSON.parse(schemaMatch[1]);
      } catch (err) {
        assert(false, `JSON-LD parses cleanly on ${route}`, String(err));
      }
      if (parsed) {
        const graph = parsed['@graph'] ?? [];
        const types = graph.map((n) => n['@type']);
        assert(types.includes('Person') && types.includes('WebSite'), `JSON-LD has Person & WebSite on ${route}`);
        const article = graph.find((node) => node['@type'] === 'BlogPosting');
        if (article) {
          const coverPath = html.match(/<img class="blog-post-cover" src="([^"]+)"/)?.[1];
          const socialImage = ogImages[0]?.[1];
          const author = graph.find((node) => node['@id'] === article.author?.['@id']);
          assert(
            Boolean(coverPath) && existsSync(resolve(distDir, `.${coverPath}`)) &&
              article.image === socialImage && socialImage?.endsWith(coverPath),
            `Article cover, social image, and JSON-LD image match a built asset on ${route}`,
          );
          assert(
            author?.['@type'] === 'Person' &&
              (!buildEnv.siteUrl || (
                author.url === generateCanonicalUrl('/about', buildEnv.siteUrl) &&
                head.includes(`property="article:author" content="${author.url}"`)
              )),
            `Article author resolves to the profile on ${route}`,
          );
        }

        if (route === '/' || route === '/services') {
          const faqNode = graph.find((n) => n['@type'] === 'FAQPage');
          assert(Boolean(faqNode), `${route} has FAQPage JSON-LD`);
          if (faqNode) {
            const visibleHtml = decodeHtmlEntities(html);
            for (const q of faqNode.mainEntity ?? []) {
              assert(
                visibleHtml.includes(q.name) && visibleHtml.includes(q.acceptedAnswer.text),
                `${route} FAQ JSON-LD matches visible DOM: "${q.name}"`,
              );
            }
          }
        }

        const bcNode = graph.find((n) => n['@type'] === 'BreadcrumbList');
        if (bcNode) {
          const items = bcNode.itemListElement ?? [];
          const sequential = items.every((entry, idx) => entry.position === idx + 1 && Boolean(entry.name));
          assert(items.length >= 2 && sequential, `BreadcrumbList JSON-LD has valid sequential positions on ${route}`);
        }
      }
    }
  }

  // Internal link validation (crawlable href="/..." links resolve to valid routes)
  const internalLinks = [...html.matchAll(/href="(\/[^"]*)"/gi)].map((m) => m[1]);
  for (const href of internalLinks) {
    if (
      href.startsWith('/assets/') ||
      href.startsWith('/fonts/') ||
      href.startsWith('/favicon') ||
      href.startsWith('/social-preview') ||
      href === '/llms.txt'
    ) {
      continue;
    }
    const cleanTarget = href.split('#')[0].split('?')[0].replace(/\/+$/, '') || '/';
    assert(validRouteSet.has(cleanTarget), `Internal link resolves on ${route}: ${href}`);
  }
}

console.log(`\nSEO Validation Summary: ${passes.length} checks passed, ${failures.length} failed.`);
if (failures.length > 0) {
  console.error('\nFAILURES:');
  for (const fail of failures) console.error(`  ✗ ${fail}`);
  process.exit(1);
}
console.log('✓ All automated technical SEO checks passed!');
