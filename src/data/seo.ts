import { GLOBAL_SITE_CONFIG, getSEOEnvironment } from '@/config/site';
import { blogCategories, insights } from '@/data/insights';
import { HOME_FAQS, SERVICES_FAQS, work } from '@/data/portfolio';
import { expertise } from '@/data/expertise';
import { generateCanonicalUrl, normalizeRoutePath } from '@/lib/seo/generateCanonical';
import { generateStructuredData } from '@/lib/seo/generateStructuredData';
import { resolveMetadata } from '@/lib/seo/resolveMetadata';
import type { BreadcrumbItem, ResolvedSEOMetadata, SEOEnvironment, SEOFields, SitemapEntry } from '@/types/seo';

interface StaticPageSEO {
  title: string;
  description: string;
  pageType: 'WebPage' | 'ProfilePage' | 'CollectionPage' | 'ContactPage' | 'AboutPage';
  breadcrumbs: readonly BreadcrumbItem[];
  seo?: SEOFields;
}

const STATIC_PAGES: Record<string, StaticPageSEO> = {
  '/': {
    title: GLOBAL_SITE_CONFIG.defaultMetaTitle,
    description: GLOBAL_SITE_CONFIG.defaultMetaDescription,
    pageType: 'WebPage',
    breadcrumbs: [],
    seo: {
      ogTitle: GLOBAL_SITE_CONFIG.defaultOgTitle,
      ogDescription: GLOBAL_SITE_CONFIG.defaultOgDescription,
      ogType: 'website',
    },
  },
  '/work': {
    title: 'Digital Marketing Case Studies',
    description:
      'See how Madhyam Shakya approached organic search for a film company, campaigns across Nepal and Australia, and higher education admissions.',
    pageType: 'CollectionPage',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Work', path: '/work' },
    ],
  },
  '/services': {
    title: 'Digital Marketing Consulting & Services',
    description:
      'Plan your next steps in SEO, social media, or paid acquisition with digital marketing consulting and services from Madhyam Shakya in Lalitpur, Nepal.',
    pageType: 'CollectionPage',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Services', path: '/services' },
    ],
  },
  '/about': {
    title: 'About Madhyam Shakya | Experience & Credentials',
    description:
      'Meet Madhyam Bimal Shakya and explore his computing background, Digital Marketing Specialist role, and experience in SEO, content, and campaign planning.',
    pageType: 'ProfilePage',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'About', path: '/about' },
    ],
    seo: {
      ogType: 'profile',
    },
  },
  '/cv': {
    title: 'Experience & CV — Madhyam Shakya',
    description:
      'Professional experience, computing background, marketing tools, and education of digital marketing strategist Madhyam Shakya in Nepal.',
    pageType: 'ProfilePage',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'About', path: '/about' },
    ],
    seo: {
      canonicalUrl: '/about',
      indexable: false,
      includeInSitemap: false,
      ogType: 'profile',
    },
  },
  '/blogs': {
    title: 'Digital Marketing Guides & SEO Blog',
    description:
      'Practical guides by Madhyam Shakya on technical SEO, website migrations, GA4 measurement, and deciding what to improve before scaling ad spend.',
    pageType: 'CollectionPage',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Blogs', path: '/blogs' },
    ],
  },
  '/contact': {
    title: 'Contact Madhyam Shakya | Project Enquiries',
    description:
      'Contact Madhyam Shakya in Lalitpur, Nepal to discuss an SEO, social media, or paid marketing project. Share your website and what you want to improve.',
    pageType: 'ContactPage',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Contact', path: '/contact' },
    ],
  },
  '/book-audit': {
    title: 'Book a Free Digital Marketing Audit',
    description:
      'Request a free digital marketing audit. Share your website and biggest marketing bottleneck for feedback on search visibility, tracking, and enquiries.',
    pageType: 'ContactPage',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Book Audit', path: '/book-audit' },
    ],
  },
};

export const publicPaths: readonly string[] = [
  ...Object.keys(STATIC_PAGES),
  ...work.map(({ slug }) => `/work/${slug}`),
  ...expertise.map(({ slug }) => `/services/${slug}`),
  ...blogCategories.map(({ slug }) => `/blogs/category/${slug}`),
  ...insights.map(({ slug }) => `/blogs/${slug}`),
];

export function getPageMetadata(
  pathname: string,
  siteUrlOrEnv?: string | Partial<SEOEnvironment>,
): ResolvedSEOMetadata {
  const envOverrides: Partial<SEOEnvironment> | undefined =
    typeof siteUrlOrEnv === 'string' ? { siteUrl: siteUrlOrEnv } : siteUrlOrEnv;
  const siteUrl = getSEOEnvironment(envOverrides).siteUrl;
  const path = normalizeRoutePath(pathname);

  const staticPage = STATIC_PAGES[path];
  if (staticPage) {
    const resolvedBase = resolveMetadata(
      {
        path,
        found: true,
        isHome: path === '/',
        contentTitle: staticPage.title,
        contentSummary: staticPage.description,
        seo: staticPage.seo,
        breadcrumbs: staticPage.breadcrumbs,
      },
      envOverrides,
    );

    const schema = generateStructuredData({
      path: staticPage.seo?.canonicalUrl ?? path,
      pageName: resolvedBase.metaTitle,
      pageDescription: resolvedBase.metaDescription,
      siteUrl,
      canonicalUrl: resolvedBase.canonicalUrl,
      imageUrl: resolvedBase.ogImage,
      pageType: staticPage.pageType,
      breadcrumbs: staticPage.breadcrumbs,
      faqs: path === '/' ? HOME_FAQS : path === '/services' ? SERVICES_FAQS : undefined,
      servicesCatalog:
        path === '/services'
          ? expertise.map((svc) => ({
              name: svc.title,
              serviceType: svc.category,
              description: svc.description,
              path: `/services/${svc.slug}`,
            }))
          : undefined,
      blogPosts:
        path === '/blogs'
          ? insights.map((post) => ({ headline: post.title, path: `/blogs/${post.slug}` }))
          : undefined,
    });

    return { ...resolvedBase, schema };
  }

  // Dynamic Case Study (/work/:slug)
  const project = work.find(({ slug }) => path === `/work/${slug}`);
  if (project) {
    const breadcrumbs: readonly BreadcrumbItem[] = [
      { name: 'Home', path: '/' },
      { name: 'Work', path: '/work' },
      { name: project.name, path },
    ];
    const resolvedBase = resolveMetadata(
      {
        path,
        found: true,
        contentTitle: project.searchTitle,
        contentSummary: project.summary,
        contentPlainText: `${project.context} ${project.outcome}`,
        seo: { metaDescription: project.searchDescription },
        breadcrumbs,
      },
      envOverrides,
    );
    const schema = generateStructuredData({
      path,
      pageName: resolvedBase.metaTitle,
      pageDescription: resolvedBase.metaDescription,
      siteUrl,
      canonicalUrl: resolvedBase.canonicalUrl,
      imageUrl: resolvedBase.ogImage,
      pageType: 'WebPage',
      breadcrumbs,
      caseStudy: {
        name: project.title,
        description: project.summary,
        about: project.field,
      },
    });
    return { ...resolvedBase, schema };
  }

  // Dynamic Service Detail (/services/:slug)
  const service = expertise.find(({ slug }) => path === `/services/${slug}`);
  if (service) {
    const breadcrumbs: readonly BreadcrumbItem[] = [
      { name: 'Home', path: '/' },
      { name: 'Services', path: '/services' },
      { name: service.title, path },
    ];
    const resolvedBase = resolveMetadata(
      {
        path,
        found: true,
        contentTitle: service.searchTitle,
        contentSummary: service.description,
        contentPlainText: service.approach.join(' '),
        seo: { metaDescription: service.searchDescription },
        breadcrumbs,
      },
      envOverrides,
    );
    const schema = generateStructuredData({
      path,
      pageName: resolvedBase.metaTitle,
      pageDescription: resolvedBase.metaDescription,
      siteUrl,
      canonicalUrl: resolvedBase.canonicalUrl,
      imageUrl: resolvedBase.ogImage,
      pageType: 'WebPage',
      breadcrumbs,
      service: {
        name: service.title,
        serviceType: service.category,
        description: service.description,
        areaServed: ['Nepal', 'Australia', 'United Kingdom'],
      },
    });
    return { ...resolvedBase, schema };
  }

  // Category pages serve as filters while each category has a single article.
  const category = blogCategories.find(({ slug }) => path === `/blogs/category/${slug}`);
  if (category) {
    const breadcrumbs: readonly BreadcrumbItem[] = [
      { name: 'Home', path: '/' },
      { name: 'Blogs', path: '/blogs' },
      { name: category.title, path },
    ];
    const resolvedBase = resolveMetadata(
      {
        path,
        found: true,
        contentTitle: `${category.title} Articles`,
        contentSummary: category.description,
        seo: { indexable: false },
        breadcrumbs,
      },
      envOverrides,
    );
    const schema = generateStructuredData({
      path,
      pageName: resolvedBase.metaTitle,
      pageDescription: resolvedBase.metaDescription,
      siteUrl,
      canonicalUrl: resolvedBase.canonicalUrl,
      imageUrl: resolvedBase.ogImage,
      pageType: 'CollectionPage',
      breadcrumbs,
    });
    return { ...resolvedBase, schema };
  }

  // Dynamic Blog Post (/blogs/:slug)
  const article = insights.find(({ slug }) => path === `/blogs/${slug}`);
  if (article) {
    const breadcrumbs: readonly BreadcrumbItem[] = [
      { name: 'Home', path: '/' },
      { name: 'Blogs', path: '/blogs' },
      { name: article.category.title, path: `/blogs/category/${article.category.slug}` },
      { name: article.title, path },
    ];
    const plainText = article.sections.map((s) => `${s.title}. ${s.text}`).join(' ');
    const wordCount = `${article.description} ${plainText}`.trim().split(/\s+/).length;

    const resolvedBase = resolveMetadata(
      {
        path,
        found: true,
        contentTitle: article.searchTitle,
        contentSummary: article.description,
        contentPlainText: plainText,
        featuredImage: article.cover,
        featuredImageAlt: article.coverAlt,
        featuredImageWidth: 800,
        featuredImageHeight: 500,
        article: {
          section: article.category.title,
          authorName: GLOBAL_SITE_CONFIG.fullName,
          authorUrl: generateCanonicalUrl('/about', siteUrl),
          wordCount,
        },
        seo: {
          ogType: 'article',
          ogTitle: article.title,
          metaDescription: article.searchDescription,
        },
        breadcrumbs,
      },
      envOverrides,
    );

    const schema = generateStructuredData({
      path,
      pageName: resolvedBase.metaTitle,
      pageDescription: resolvedBase.metaDescription,
      siteUrl,
      canonicalUrl: resolvedBase.canonicalUrl,
      imageUrl: resolvedBase.ogImage,
      pageType: 'WebPage',
      breadcrumbs,
      article: {
        headline: article.title,
        description: article.description,
        section: article.category.title,
        wordCount,
        imageUrl: resolvedBase.ogImage,
      },
    });
    return { ...resolvedBase, schema };
  }

  // 404 Not Found
  return resolveMetadata(
    {
      path,
      found: false,
      contentTitle: 'Page not found',
      contentSummary: 'This page could not be found. Browse Madhyam Shakya’s work, services, and digital marketing guides.',
      seo: {
        indexable: false,
        includeInSitemap: false,
      },
    },
    envOverrides,
  );
}

/**
 * Generates the CMS-ready sitemap entry inventory directly from all resolved public routes.
 */
export function getSitemapEntries(siteUrl?: string | null, envOverrides?: Partial<SEOEnvironment>): SitemapEntry[] {
  const effectiveSiteUrl = getSEOEnvironment({ ...envOverrides, siteUrl: siteUrl ?? envOverrides?.siteUrl }).siteUrl;
  return publicPaths.map((path) => {
    const resolved = getPageMetadata(path, { ...envOverrides, siteUrl: effectiveSiteUrl });
    return {
      path: resolved.path,
      canonicalUrl: resolved.canonicalUrl ?? generateCanonicalUrl(resolved.path, effectiveSiteUrl),
      indexable: resolved.indexable,
      includeInSitemap: resolved.includeInSitemap,
      lastModified: resolved.lastModified,
    };
  });
}

export const sitemapPaths: readonly string[] = publicPaths.filter(
  (path) => getPageMetadata(path, { indexingEnabled: true }).includeInSitemap,
);
