import migrationCover from '@/assets/blog/blog-migration.webp';
import measurementCover from '@/assets/blog/blog-measurement.webp';
import adsCover from '@/assets/blog/blog-ads.webp';

export const blogCategories = [
  { slug: 'technical-seo', title: 'Technical SEO', description: 'Practical guidance on helping search engines find, understand, and keep track of the pages that matter.' },
  { slug: 'measurement', title: 'Measurement', description: 'Connect search visibility, website actions, and the enquiries that matter to your business.' },
  { slug: 'strategy', title: 'Strategy', description: 'Decide where to focus your marketing, what to improve, and what to test before you invest more.' },
] as const;

export const insights = [
  {
    slug: 'website-migration-checklist',
    category: blogCategories[0],
    cover: migrationCover,
    coverAlt: 'Printed website layouts beside a coiled network cable',
    searchTitle: 'Website Migration SEO Checklist',
    searchDescription: 'Plan a website move without losing track of search traffic. Inventory important URLs, map redirects, and check indexing and enquiries after launch.',
    linkLabel: 'Read the migration checklist',
    relatedService: { path: '/services/seo', label: 'SEO strategy services' },
    title: 'What to check before a website migration',
    description: 'A practical checklist for preserving search visibility and measurement when a website moves.',
    sections: [
      { title: 'Inventory the pages that matter', text: 'Export URLs from analytics, Search Console, and your current sitemap. Mark the pages that generate leads or earn links, and save a baseline for organic clicks and enquiries before launch.' },
      { title: 'Map old URLs to useful destinations', text: 'Match changed URLs to their closest equivalents. Test that each permanent redirect lands directly on the intended page and that internal links, canonicals, and the new sitemap point there too.' },
      { title: 'Compare after launch', text: 'Check that priority pages return 200 and that launch removed any staging noindex rules. Inspect key URLs in Search Console, test enquiry tracking, and compare clicks and leads against your baseline.' },
    ],
  },
  {
    slug: 'organic-search-enquiries',
    category: blogCategories[1],
    cover: measurementCover,
    coverAlt: 'A hand placing a glass marker on an ascending line chart',
    searchTitle: 'How to Track Organic Search Enquiries',
    searchDescription: 'Use Search Console, GA4, and lead records to see which landing pages attract organic visitors and which enquiries are worth following up.',
    linkLabel: 'Read the measurement guide',
    relatedService: { path: '/services/seo', label: 'SEO strategy services' },
    title: 'How to tell if organic search brings enquiries',
    description: 'Connect search discovery, website actions, and lead quality to understand organic acquisition.',
    sections: [
      { title: 'Start with a business action', text: 'Define what counts as an enquiry across forms, calls, and messages. Test that GA4 records a form submission once after success. Keep contact clicks separate so they do not inflate lead counts.' },
      { title: 'Connect discovery to the website', text: 'Compare Search Console clicks by page with GA4 organic-search sessions and key events by landing page. Use the same date range and review trends at page level. The two tools count different activities.' },
      { title: 'Close the loop with the people handling leads', text: 'Record how people heard about you and whether the enquiry was qualified. Review those notes alongside analytics to spot landing pages that attract visits but generate few useful conversations.' },
    ],
  },
  {
    slug: 'plan-before-buying-more-ads',
    category: blogCategories[2],
    cover: adsCover,
    coverAlt: 'A smartphone beside two abstract campaign design prints',
    searchTitle: 'What to Fix Before Increasing Ad Spend',
    searchDescription: 'Check offer clarity, mobile landing pages, and conversion tracking before raising your ad budget. Use lead quality to decide what to test next.',
    linkLabel: 'Read the ad budget guide',
    relatedService: { path: '/services/performance-marketing', label: 'Performance marketing services' },
    title: 'What to fix before buying more ads',
    description: 'A short guide to diagnosing problems with the offer, landing page, and measurement before raising the budget.',
    sections: [
      { title: 'Look at the promise', text: 'Compare the ad and landing page on a phone. Check whether both describe the same offer, who it is for, and what happens when someone takes the next step.' },
      { title: 'Check the next step', text: 'Submit a test enquiry from a phone. Confirm the conversion records after the form succeeds and the lead reaches the person who handles follow-up.' },
      { title: 'Decide what the next test should answer', text: 'Test one change you can evaluate, such as making the offer more specific. Agree on a qualified-lead target before you spend more and review the result after enough enquiries come in.' },
    ],
  },
] as const;

export type Insight = (typeof insights)[number];

export function readingMinutes(article: Insight) {
  const text = [article.description, ...article.sections.map(({ title, text }) => `${title} ${text}`)].join(' ');
  return Math.max(1, Math.ceil(text.trim().split(/\s+/).length / 220));
}
