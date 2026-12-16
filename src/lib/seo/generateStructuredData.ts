import { GLOBAL_SITE_CONFIG } from '@/config/site';
import type { BreadcrumbItem, FaqItem } from '@/types/seo';
import { generateCanonicalUrl, normalizeProductionOrigin, resolveAbsoluteAssetUrl } from './generateCanonical';

export interface StructuredDataOptions {
  path: string;
  pageName: string;
  pageDescription: string;
  siteUrl?: string | null;
  canonicalUrl?: string;
  imageUrl?: string;
  pageType?: 'WebPage' | 'ProfilePage' | 'CollectionPage' | 'ContactPage' | 'AboutPage';
  breadcrumbs?: readonly BreadcrumbItem[];
  faqs?: readonly FaqItem[];
  article?: {
    headline: string;
    description: string;
    section?: string;
    wordCount?: number;
    datePublished?: string;
    dateModified?: string;
    imageUrl?: string;
  };
  caseStudy?: {
    name: string;
    description: string;
    about: string;
    datePublished?: string;
    dateModified?: string;
  };
  service?: {
    name: string;
    serviceType: string;
    description: string;
    areaServed?: readonly string[];
  };
  servicesCatalog?: ReadonlyArray<{
    name: string;
    serviceType: string;
    description: string;
    path: string;
  }>;
  blogPosts?: ReadonlyArray<{
    headline: string;
    path: string;
  }>;
}

function entityId(origin: string | undefined, fragment: string, path = '/'): string {
  if (!origin) return `#${fragment}`;
  const cleanPath = path === '/' ? '/' : path.replace(/\/+$/, '');
  return `${origin}${cleanPath}#${fragment}`;
}

export function serializeJsonLd(schema: Record<string, unknown>): string {
  return JSON.stringify(schema)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export function filterValidFaqs(faqs: readonly FaqItem[] | undefined): FaqItem[] {
  if (!faqs || faqs.length === 0) return [];
  return [...faqs]
    .filter((item) => item && item.published === true && item.question.trim().length > 0 && item.answer.trim().length > 0)
    .sort((a, b) => a.order - b.order);
}

/**
 * Generates Schema.org @graph structured data strictly from verified visible content.
 * Deliberately excludes LocalBusiness, Organization, Offer, Product, Review, and AggregateRating
 * to represent Madhyam Shakya accurately as an individual professional brand.
 */
export function generateStructuredData(options: StructuredDataOptions): Record<string, unknown> {
  const origin = normalizeProductionOrigin(options.siteUrl);
  const pageUrl = options.canonicalUrl ?? generateCanonicalUrl(options.path, origin);
  const defaultImage = resolveAbsoluteAssetUrl(GLOBAL_SITE_CONFIG.defaultSocialImage.path, origin);
  const pageImage = resolveAbsoluteAssetUrl(options.imageUrl ?? defaultImage, origin);

  const personId = entityId(origin, 'person');
  const websiteId = entityId(origin, 'website');
  const webpageId = entityId(origin, 'webpage', options.path);
  const primaryImageId = entityId(origin, 'primaryimage', options.path);

  // Person entity (verified professional details only — no personal phone or street address)
  const person: Record<string, unknown> = {
    '@type': 'Person',
    '@id': personId,
    name: GLOBAL_SITE_CONFIG.publicBrandName,
    alternateName: GLOBAL_SITE_CONFIG.fullName,
    jobTitle: GLOBAL_SITE_CONFIG.jobTitle,
    description: GLOBAL_SITE_CONFIG.defaultMetaDescription,
    email: `mailto:${GLOBAL_SITE_CONFIG.publicEmail}`,
    image: defaultImage,
    sameAs: [...GLOBAL_SITE_CONFIG.verifiedSameAs],
    knowsAbout: [...GLOBAL_SITE_CONFIG.knowsAbout],
    homeLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        addressLocality: GLOBAL_SITE_CONFIG.location.city,
        addressCountry: GLOBAL_SITE_CONFIG.location.countryCode,
      },
    },
  };
  if (origin) person.url = generateCanonicalUrl('/about', origin);

  // WebSite entity
  const website: Record<string, unknown> = {
    '@type': 'WebSite',
    '@id': websiteId,
    name: GLOBAL_SITE_CONFIG.siteName,
    alternateName: GLOBAL_SITE_CONFIG.fullName,
    description: GLOBAL_SITE_CONFIG.defaultMetaDescription,
    inLanguage: GLOBAL_SITE_CONFIG.language,
    publisher: { '@id': personId },
    author: { '@id': personId },
  };
  if (origin) website.url = `${origin}/`;

  // Primary ImageObject
  const primaryImage: Record<string, unknown> = {
    '@type': 'ImageObject',
    '@id': primaryImageId,
    url: pageImage,
    contentUrl: pageImage,
  };

  // WebPage (or specialized subtype: ProfilePage, CollectionPage, ContactPage)
  const pageNode: Record<string, unknown> = {
    '@type': options.pageType ?? 'WebPage',
    '@id': webpageId,
    name: options.pageName,
    description: options.pageDescription,
    inLanguage: GLOBAL_SITE_CONFIG.language,
    isPartOf: { '@id': websiteId },
    about: { '@id': personId },
    primaryImageOfPage: { '@id': primaryImageId },
  };
  if (pageUrl) pageNode.url = pageUrl;
  if (options.pageType === 'ProfilePage' || options.pageType === 'ContactPage') {
    pageNode.mainEntity = { '@id': personId };
  }

  const graph: Record<string, unknown>[] = [person, website, primaryImage, pageNode];

  // BreadcrumbList reflects the route hierarchy and its parent pages.
  if (options.breadcrumbs && options.breadcrumbs.length > 1) {
    const breadcrumbId = entityId(origin, 'breadcrumb', options.path);
    pageNode.breadcrumb = { '@id': breadcrumbId };
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': breadcrumbId,
      itemListElement: options.breadcrumbs.map((crumb, index) => {
        const crumbUrl = generateCanonicalUrl(crumb.path, origin);
        return {
          '@type': 'ListItem',
          position: index + 1,
          name: crumb.name,
          ...(crumbUrl ? { item: crumbUrl } : {}),
        };
      }),
    });
  }

  // FAQPage (strictly synchronized with visible published FAQ entries)
  const validFaqs = filterValidFaqs(options.faqs);
  if (validFaqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': entityId(origin, 'faq', options.path),
      isPartOf: { '@id': webpageId },
      mainEntity: validFaqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question.trim(),
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer.trim(),
        },
      })),
    });
  }

  // BlogPosting (for genuine published articles only)
  if (options.article) {
    const articleImage = resolveAbsoluteAssetUrl(options.article.imageUrl ?? pageImage, origin);
    const blogPosting: Record<string, unknown> = {
      '@type': 'BlogPosting',
      '@id': entityId(origin, 'article', options.path),
      headline: options.article.headline,
      description: options.article.description,
      inLanguage: GLOBAL_SITE_CONFIG.language,
      image: articleImage,
      author: { '@id': personId },
      publisher: { '@id': personId },
      mainEntityOfPage: { '@id': webpageId },
    };
    if (pageUrl) blogPosting.url = pageUrl;
    if (options.article.section) blogPosting.articleSection = options.article.section;
    if (options.article.wordCount) blogPosting.wordCount = options.article.wordCount;
    if (options.article.datePublished) blogPosting.datePublished = options.article.datePublished;
    if (options.article.dateModified) blogPosting.dateModified = options.article.dateModified;
    graph.push(blogPosting);
  }

  // Case Study CreativeWork (authentic qualitative portfolio documentation)
  if (options.caseStudy) {
    const workNode: Record<string, unknown> = {
      '@type': 'CreativeWork',
      '@id': entityId(origin, 'case-study', options.path),
      name: options.caseStudy.name,
      description: options.caseStudy.description,
      about: options.caseStudy.about,
      author: { '@id': personId },
      creator: { '@id': personId },
      inLanguage: GLOBAL_SITE_CONFIG.language,
      mainEntityOfPage: { '@id': webpageId },
      image: defaultImage,
    };
    if (pageUrl) workNode.url = pageUrl;
    if (options.caseStudy.datePublished) workNode.datePublished = options.caseStudy.datePublished;
    if (options.caseStudy.dateModified) workNode.dateModified = options.caseStudy.dateModified;
    graph.push(workNode);
  }

  // Individual Service (personal professional service without LocalBusiness/Offer)
  if (options.service) {
    const serviceNode: Record<string, unknown> = {
      '@type': 'Service',
      '@id': entityId(origin, 'service', options.path),
      name: options.service.name,
      serviceType: options.service.serviceType,
      description: options.service.description,
      provider: { '@id': personId },
      mainEntityOfPage: { '@id': webpageId },
    };
    if (pageUrl) serviceNode.url = pageUrl;
    if (options.service.areaServed?.length) {
      serviceNode.areaServed = [...options.service.areaServed];
    }
    graph.push(serviceNode);
  }

  // Services index ItemList (linking to individual Service entries without Offer/LocalBusiness)
  if (options.servicesCatalog && options.servicesCatalog.length > 0) {
    graph.push({
      '@type': 'ItemList',
      '@id': entityId(origin, 'services-list', options.path),
      name: 'Digital Marketing Services',
      itemListElement: options.servicesCatalog.map((svc, index) => {
        const svcUrl = generateCanonicalUrl(svc.path, origin);
        return {
          '@type': 'ListItem',
          position: index + 1,
          item: {
            '@type': 'Service',
            name: svc.name,
            serviceType: svc.serviceType,
            description: svc.description,
            provider: { '@id': personId },
            ...(svcUrl ? { url: svcUrl } : {}),
          },
        };
      }),
    });
  }

  // Blog index schema
  if (options.blogPosts && options.blogPosts.length > 0) {
    const blogNode: Record<string, unknown> = {
      '@type': 'Blog',
      '@id': entityId(origin, 'blog', options.path),
      name: options.pageName,
      description: options.pageDescription,
      inLanguage: GLOBAL_SITE_CONFIG.language,
      author: { '@id': personId },
      mainEntityOfPage: { '@id': webpageId },
    };
    if (pageUrl) blogNode.url = pageUrl;
    graph.push(blogNode);
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}
