/* eslint-disable react-refresh/only-export-components */
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { SiteRoutes } from '@/router';

export { getPageMetadata, getSitemapEntries, publicPaths, sitemapPaths } from '@/data/seo';
export { GLOBAL_SITE_CONFIG, getSEOEnvironment } from '@/config/site';
export { generateCanonicalUrl, normalizeProductionOrigin } from '@/lib/seo/generateCanonical';
export { generateLlmsTxt } from '@/lib/seo/generateLlmsTxt';
export { generateRobotsTxt, generateSitemapXml } from '@/lib/seo/generateSitemap';
export { filterValidFaqs, generateStructuredData, serializeJsonLd } from '@/lib/seo/generateStructuredData';
export { resolveMetadata } from '@/lib/seo/resolveMetadata';
export { validateFaqRecords, validateMetadataSet } from '@/lib/seo/validateMetadata';
export { HOME_FAQS } from '@/data/portfolio';

export async function renderPage(location: string) {
  return renderToString(
    <StaticRouter location={location}>
      <SiteRoutes />
    </StaticRouter>,
  );
}
