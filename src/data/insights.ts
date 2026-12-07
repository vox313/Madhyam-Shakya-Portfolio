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
    coverAlt: 'Technical SEO website migration checklist illustration showing URL mapping and crawl preservation',
    title: 'What to check before a website migration',
    description: 'A practical checklist for preserving search visibility and measurement when a website moves.',
    sections: [
      { title: 'Inventory the pages that matter', text: 'Before launch, export important URLs from analytics, Search Console, and the existing sitemap. Note which pages bring enquiries, earn links, or answer queries that matter to the business.' },
      { title: 'Map old URLs to useful destinations', text: 'Match each important old page to the closest relevant new page. Test the destination, redirects, internal links, canonicals, and indexability on a release candidate.' },
      { title: 'Compare after launch', text: 'Check crawl errors and priority pages first. Compare search visibility and meaningful actions with your pre-launch baseline. Agree in advance on who will investigate unexpected changes.' },
    ],
  },
  {
    slug: 'organic-search-enquiries',
    category: blogCategories[1],
    cover: measurementCover,
    coverAlt: 'Marketing measurement diagram connecting organic search discovery to website enquiries',
    title: 'How to tell if organic search brings enquiries',
    description: 'Connect search discovery, website actions, and lead quality to understand organic acquisition.',
    sections: [
      { title: 'Start with a business action', text: 'Agree what an enquiry means across forms, calls, and messages. Define which enquiries are worth following up so raw activity and useful demand can be compared.' },
      { title: 'Connect discovery to the website', text: 'Use Search Console to see which pages and searches bring visibility. Use analytics to see what visitors do on those pages. Compare the same periods and account for campaign or measurement changes.' },
      { title: 'Close the loop with the people handling leads', text: 'Ask how customers found the business and record the answer where the team can review it. Treat channel attribution as partial evidence and compare it with what people say.' },
    ],
  },
  {
    slug: 'plan-before-buying-more-ads',
    category: blogCategories[2],
    cover: adsCover,
    coverAlt: 'Paid advertising strategy illustration reviewing offer clarity, landing pages, and tracking before scaling budget',
    title: 'What to fix before buying more ads',
    description: 'A short guide to diagnosing problems with the offer, landing page, and measurement before raising the budget.',
    sections: [
      { title: 'Look at the promise', text: 'Ask whether the campaign gives the intended customer a clear reason to act. Compare the creative, offer, and landing page as one journey.' },
      { title: 'Check the next step', text: 'Try submitting an enquiry yourself on a phone. Confirm that it reaches the right person and that the business can follow up.' },
      { title: 'Decide what the next test should answer', text: 'Change one meaningful thing at a time where you can. Define the result that would persuade you to expand, adjust, or pause the campaign.' },
    ],
  },
] as const;

export type Insight = (typeof insights)[number];

export function readingMinutes(article: Insight) {
  const text = [article.description, ...article.sections.map(({ title, text }) => `${title} ${text}`)].join(' ');
  return Math.max(1, Math.ceil(text.trim().split(/\s+/).length / 220));
}
