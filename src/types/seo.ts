/**
 * Future-CMS-compatible SEO content & metadata interfaces.
 * Designed so local structured content can later be replaced directly by
 * PostgreSQL / Supabase records without changing frontend SEO resolution.
 */

export type OpenGraphType = 'website' | 'article' | 'profile';
export type TwitterCardType = 'summary' | 'summary_large_image';

/**
 * Editable SEO fields attached to any CMS-managed Page, Article, or Case Study.
 */
export interface SEOFields {
  metaTitle?: string | null;
  metaDescription?: string | null;
  canonicalUrl?: string | null;
  robotsOverride?: string | null;
  ogTitle?: string | null;
  ogDescription?: string | null;
  ogImage?: string | null;
  ogImageAlt?: string | null;
  ogImageWidth?: number | null;
  ogImageHeight?: number | null;
  ogType?: OpenGraphType | null;
  twitterCard?: TwitterCardType | null;
  twitterTitle?: string | null;
  twitterDescription?: string | null;
  twitterImage?: string | null;
  twitterImageAlt?: string | null;
  indexable?: boolean | null;
  includeInSitemap?: boolean | null;
  lastModified?: string | null;
  publishedAt?: string | null;
}

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  order: number;
  published: boolean;
  page?: string;
}

export interface ArticleMetaContext {
  section?: string | null;
  authorName?: string | null;
  authorUrl?: string | null;
  publishedTime?: string | null;
  modifiedTime?: string | null;
  wordCount?: number | null;
}

export interface SEOEnvironment {
  siteUrl: string;
  indexingEnabled: boolean;
  gscVerification: string;
  bingVerification: string;
  ga4Id: string;
  gtmId: string;
}

export interface MetadataResolutionInput {
  path: string;
  found?: boolean;
  seo?: SEOFields | null;
  contentTitle?: string | null;
  contentSummary?: string | null;
  contentPlainText?: string | null;
  featuredImage?: string | null;
  featuredImageAlt?: string | null;
  featuredImageWidth?: number | null;
  featuredImageHeight?: number | null;
  isHome?: boolean;
  article?: ArticleMetaContext | null;
  breadcrumbs?: readonly BreadcrumbItem[];
  structuredData?: Record<string, unknown> | null;
}

export interface ResolvedSEOMetadata {
  path: string;
  found: boolean;
  metaTitle: string;
  metaDescription: string;
  canonicalUrl?: string;
  robots: string;
  indexable: boolean;
  includeInSitemap: boolean;
  lastModified?: string;
  siteName: string;
  locale: string;
  language: string;
  ogTitle: string;
  ogDescription: string;
  ogType: OpenGraphType;
  ogUrl?: string;
  ogImage: string;
  ogImageAlt: string;
  ogImageWidth?: number;
  ogImageHeight?: number;
  twitterCard: TwitterCardType;
  twitterTitle: string;
  twitterDescription: string;
  twitterImage: string;
  twitterImageAlt: string;
  article?: {
    section?: string;
    author?: string;
    authorUrl?: string;
    publishedTime?: string;
    modifiedTime?: string;
  };
  breadcrumbs: readonly BreadcrumbItem[];
  schema?: Record<string, unknown>;
}

export interface SitemapEntry {
  path: string;
  canonicalUrl?: string;
  indexable: boolean;
  includeInSitemap: boolean;
  lastModified?: string;
}

export interface SEOValidationIssue {
  level: 'error' | 'warning';
  code: string;
  route: string;
  message: string;
}
