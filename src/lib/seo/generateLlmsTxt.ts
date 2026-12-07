import { GLOBAL_SITE_CONFIG } from '@/config/site';
import { EDUCATION, EXPERIENCE, TOOLS } from '@/data/experience';
import { expertise } from '@/data/expertise';
import { blogCategories, insights } from '@/data/insights';
import { HOME_FAQS, SERVICES_FAQS, stages, work } from '@/data/portfolio';
import { CONTACT_EMAIL, CONTACT_PHONES, LINKEDIN_URL } from '@/data/site';
import { generateCanonicalUrl, normalizeProductionOrigin } from './generateCanonical';

/**
 * Generates an llmstxt.org-compliant Markdown index (`llms.txt`) from verified site data.
 * - Uses full canonical HTTPS URLs when a valid production `siteUrl` is configured.
 * - Falls back cleanly to root-relative paths (`/work`, `/services/seo`, etc.) when no
 *   production domain is set yet (never invents an unverified domain).
 */
export function generateLlmsTxt(options?: { siteUrl?: string | null }): string {
  const origin = normalizeProductionOrigin(options?.siteUrl);
  const urlFor = (route: string): string => {
    if (origin) {
      return generateCanonicalUrl(route, origin) ?? route;
    }
    return route === '/' ? '/' : route.replace(/\/+$/, '');
  };

  const phoneSummary = CONTACT_PHONES.map((p) => p.display).join(' / ');

  const lines: string[] = [
    `# ${GLOBAL_SITE_CONFIG.publicBrandName} — ${GLOBAL_SITE_CONFIG.jobTitle}`,
    '',
    `> ${GLOBAL_SITE_CONFIG.fullName} (publicly ${GLOBAL_SITE_CONFIG.publicBrandName}) is a ${GLOBAL_SITE_CONFIG.jobTitle} based in ${GLOBAL_SITE_CONFIG.location.city}, ${GLOBAL_SITE_CONFIG.location.country}. He combines a computing background (BSc Hons Computing, MBA in progress) with 3+ years of hands-on experience in technical SEO, organic search strategy, content, social media, and performance marketing (Meta & Google Ads) for organisations across Nepal, Australia, the UK, and Dubai.`,
    '',
    'This site is the official portfolio, service overview, case study archive, and practical marketing blog of Madhyam Shakya. Every case study outcome, role, and credential listed below reflects verified experience; unverified quantitative metrics are intentionally omitted.',
    '',
    '## Core Pages',
    '',
    `- [Home](${urlFor('/')}): Overview of positioning, core expertise, selected client work, the 6-stage Strategic Ascent process, latest guides, and FAQs.`,
    `- [Work & Case Studies](${urlFor('/work')}): Selected digital marketing case studies across organic search, cross-market campaigns, and higher education admissions.`,
    `- [Services](${urlFor('/services')}): SEO, Social Media Marketing, and Performance Marketing services, engagement models, and 90-day delivery horizon.`,
    `- [About & Experience](${urlFor('/about')}): Professional background, career timeline, skills, tools stack, and academic credentials.`,
    `- [Blogs & Guides](${urlFor('/blogs')}): Practical guides on technical SEO, marketing measurement, and campaign strategy.`,
    `- [Contact](${urlFor('/contact')}): Project enquiry brief form and direct contact details.`,
    `- [Book a Free Audit](${urlFor('/book-audit')}): Request a focused marketing and technical SEO audit.`,
    '',
    '## Services',
    '',
    ...expertise.map(
      (service) =>
        `- [${service.title}](${urlFor(`/services/${service.slug}`)}): ${service.description} Focus areas: ${service.topics.join(', ')}.`,
    ),
    '',
    '## Case Studies',
    '',
    ...work.map(
      (item) =>
        `- [${item.name} — ${item.title}](${urlFor(`/work/${item.slug}`)}): ${item.summary} (${item.field}; ${item.role}.)`,
    ),
    '',
    '## Articles & Guides',
    '',
    ...insights.map(
      (article) =>
        `- [${article.title}](${urlFor(`/blogs/${article.slug}`)}): ${article.description} Category: ${article.category.title}.`,
    ),
    '',
    '### Blog Categories',
    '',
    ...blogCategories.map(
      (category) => `- [${category.title}](${urlFor(`/blogs/category/${category.slug}`)}): ${category.description}`,
    ),
    '',
    '## How Projects Run (The Strategic Ascent)',
    '',
    ...stages.map((stage, index) => `${index + 1}. **${stage.title}** — ${stage.detail}`),
    '',
    '## Experience & Credentials',
    '',
    ...EXPERIENCE.map(
      (item) =>
        `- **${item.role}**, ${item.company}${item.location ? ` (${item.location})` : ''} · ${item.period}: ${item.summary}`,
    ),
    '',
    `- **Education**: ${EDUCATION.map((e) => `${e.degree} (${e.detail})`).join('; ')}.`,
    `- **Core Tools**: ${TOOLS.join(', ')}.`,
    '',
    '## Frequently Asked Questions',
    '',
    ...HOME_FAQS.filter((faq) => faq.published).flatMap((faq) => [
      `### ${faq.question}`,
      faq.answer,
      '',
    ]),
    ...SERVICES_FAQS.filter((faq) => faq.published).flatMap((faq) => [
      `### ${faq.question}`,
      faq.answer,
      '',
    ]),
    '## Contact & Verified Profiles',
    '',
    `- Email: ${CONTACT_EMAIL}`,
    `- Phone (Nepal): ${phoneSummary}`,
    `- Location: ${GLOBAL_SITE_CONFIG.location.city}, ${GLOBAL_SITE_CONFIG.location.country} (available remotely across markets)`,
    `- LinkedIn: ${LINKEDIN_URL}`,
    `- Direct Brief Form: ${urlFor('/contact')}`,
    '',
    '## Optional',
    '',
    `- [Privacy Policy](${urlFor('/privacy')}): How visitor enquiries and site data are handled.`,
    `- [Terms of Use](${urlFor('/terms')}): Terms governing use of this website.`,
    ...(origin ? [`- [XML Sitemap](${origin}/sitemap.xml): Machine-readable list of all indexable URLs.`] : []),
    '',
  ];

  return lines.join('\n');
}
