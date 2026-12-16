import type { SEOEnvironment } from '@/types/seo';
import { CONTACT_EMAIL, CONTACT_PHONES, LINKEDIN_URL } from '@/data/site';

/**
 * Single source of truth for global website, brand, author, and SEO defaults.
 * Deployment settings can override the public production defaults.
 */
export const GLOBAL_SITE_CONFIG = {
  productionUrl: 'https://madhyam-shakya.vercel.app',
  googleSiteVerification: 'ks-1KDpGJNJXw9wU3Sfd7qwbowihi_kOL5AY4opeGOg',
  siteName: 'Madhyam Shakya',
  fullName: 'Madhyam Bimal Shakya',
  publicBrandName: 'Madhyam Shakya',
  jobTitle: 'Digital Marketing Strategist',
  location: {
    city: 'Lalitpur',
    country: 'Nepal',
    countryCode: 'NP',
  },
  language: 'en',
  locale: 'en_US',
  themeColor: '#f6f5ef',
  faviconPath: '/favicon.svg',
  defaultSocialImage: {
    path: '/social-preview.jpg',
    width: 1200,
    height: 630,
    alt: 'Madhyam Shakya — Digital Marketing Strategist in Nepal',
  },
  titleTemplate: '%s | Madhyam Shakya',
  defaultMetaTitle: 'Madhyam Shakya | Digital Marketing Strategist in Nepal',
  defaultMetaDescription:
    'Madhyam Shakya is a Digital Marketing Strategist in Nepal. He helps businesses prioritise SEO, content, and paid campaigns to generate qualified enquiries.',
  defaultOgTitle: 'Madhyam Shakya — Digital Marketing Strategist',
  defaultOgDescription:
    'I help businesses decide where to focus SEO, content, and paid campaigns. Explore my services and case studies.',
  linkedInUrl: LINKEDIN_URL,
  verifiedSameAs: [LINKEDIN_URL] as readonly string[],
  publicEmail: CONTACT_EMAIL,
  publicPhones: CONTACT_PHONES,
  knowsAbout: [
    'Digital Marketing Strategy',
    'Search Engine Optimisation',
    'Technical SEO',
    'Organic Growth Strategy',
    'Content Strategy',
    'Brand Positioning',
    'Performance Marketing',
    'Social Media Marketing',
    'Website Optimisation',
    'Digital Transformation',
    'Business Strategy',
  ] as readonly string[],
} as const;

/**
 * Reads environment variables safely in both Vite browser bundles and Node prerender scripts.
 */
export function getSEOEnvironment(overrides?: Partial<SEOEnvironment>): SEOEnvironment {
  const env = (typeof import.meta !== 'undefined' && import.meta.env) ? import.meta.env : ({} as Record<string, string | undefined>);
  const vercelHost = env.VITE_VERCEL_PROJECT_PRODUCTION_URL?.trim();
  const defaultSiteUrl = vercelHost
    ? `https://${vercelHost}`
    : env.PROD ? GLOBAL_SITE_CONFIG.productionUrl : '';
  const siteUrl = overrides?.siteUrl ?? (env.VITE_SITE_URL?.trim() || defaultSiteUrl);
  const rawIndexing = env.VITE_INDEXING_ENABLED?.trim().toLowerCase();
  const indexingEnabled =
    overrides?.indexingEnabled ??
    (env.VITE_VERCEL_ENV !== 'preview' && rawIndexing !== 'false' && rawIndexing !== '0');

  return {
    siteUrl: siteUrl.trim(),
    indexingEnabled,
    gscVerification: overrides?.gscVerification ??
      (env.VITE_GSC_VERIFICATION?.trim() || GLOBAL_SITE_CONFIG.googleSiteVerification),
    bingVerification: (overrides?.bingVerification ?? env.VITE_BING_VERIFICATION ?? '').trim(),
    ga4Id: (overrides?.ga4Id ?? env.VITE_GA4_ID ?? '').trim(),
    gtmId: (overrides?.gtmId ?? env.VITE_GTM_ID ?? '').trim(),
  };
}
