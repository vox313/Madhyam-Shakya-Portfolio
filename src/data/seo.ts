import { GLOBAL_SITE_CONFIG } from '@/config/site';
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
    title: 'Selected Work & Case Studies',
    description:
      'Explore digital marketing case studies across technical SEO, cross-market campaigns, and education admissions delivered by Madhyam Shakya.',
    pageType: 'CollectionPage',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Work', path: '/work' },
    ],
  },
  '/services': {
    title: 'Digital Marketing Strategy & Services',
    description:
      'Search engine optimisation, social media marketing, paid acquisition, and conversion measurement designed to turn digital visibility into qualified enquiries.',
    pageType: 'CollectionPage',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Services', path: '/services' },
    ],
  },
  '/about': {
    title: 'About Madhyam Shakya — Digital Marketing Strategist',
    description:
      'Meet Madhyam Bimal Shakya: digital marketing strategist in Nepal combining computing roots, technical SEO, brand positioning, and cross-market campaign strategy.',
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
    title: 'Digital Marketing & SEO Blogs',
    description:
      'Practical guides by Madhyam Shakya on technical SEO, website migrations, GA4 measurement, and deciding what to improve before scaling ad spend.',
    pageType: 'CollectionPage',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Blogs', path: '/blogs' },
    ],
  },
  '/contact': {
    title: 'Contact Madhyam Shakya — Discuss a Project',
    description:
      'Send a project brief or reach Madhyam Shakya in Nepal to discuss SEO, social media strategy, paid campaigns, or full-funnel digital marketing.',
    pageType: 'ContactPage',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Contact', path: '/contact' },
    ],
  },
  '/book-audit': {
    title: 'Book a Free Digital Marketing Audit',
    description:
      'Request a focused diagnostic review of your website, search visibility, and acquisition funnel to uncover your highest-impact growth priorities.',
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
      siteUrl: envOverrides?.siteUrl ?? import.meta.env.VITE_SITE_URL,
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
        contentTitle: `${project.name} Case Study — ${project.field}`,
        contentSummary: project.summary,
        contentPlainText: `${project.context} ${project.outcome}`,
        breadcrumbs,
      },
      envOverrides,
    );
    const schema = generateStructuredData({
      path,
      pageName: resolvedBase.metaTitle,
      pageDescription: resolvedBase.metaDescription,
      siteUrl: envOverrides?.siteUrl ?? import.meta.env.VITE_SITE_URL,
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
        contentTitle: `${service.title} Services`,
        contentSummary: service.description,
        contentPlainText: service.approach.join(' '),
        breadcrumbs,
      },
      envOverrides,
    );
    const schema = generateStructuredData({
      path,
      pageName: resolvedBase.metaTitle,
      pageDescription: resolvedBase.metaDescription,
      siteUrl: envOverrides?.siteUrl ?? import.meta.env.VITE_SITE_URL,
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

  // Dynamic Blog Category (/blogs/category/:category)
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
        breadcrumbs,
      },
      envOverrides,
    );
    const schema = generateStructuredData({
      path,
      pageName: resolvedBase.metaTitle,
      pageDescription: resolvedBase.metaDescription,
      siteUrl: envOverrides?.siteUrl ?? import.meta.env.VITE_SITE_URL,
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
        contentTitle: article.title,
        contentSummary: article.description,
        contentPlainText: plainText,
        featuredImageAlt: article.coverAlt,
        article: {
          section: article.category.title,
          authorName: GLOBAL_SITE_CONFIG.fullName,
          wordCount,
        },
        seo: {
          ogType: 'article',
        },
        breadcrumbs,
      },
      envOverrides,
    );

    const schema = generateStructuredData({
      path,
      pageName: resolvedBase.metaTitle,
      pageDescription: resolvedBase.metaDescription,
      siteUrl: envOverrides?.siteUrl ?? import.meta.env.VITE_SITE_URL,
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
  const effectiveSiteUrl = siteUrl ?? envOverrides?.siteUrl ?? import.meta.env.VITE_SITE_URL;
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

export const sitemapPaths: readonly string[] = publicPaths.filter((path) => path !== '/cv');
