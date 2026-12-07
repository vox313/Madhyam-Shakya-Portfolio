import type { FaqItem } from '@/types/seo';

export const work = [
  {
    slug: 'the-film-nepal',
    name: 'The Film Nepal',
    initials: 'TFN',
    field: 'Organic search and content',
    title: 'How people found The Film Nepal through search',
    summary: 'An organic visibility project that led to inbound enquiries without paid advertising for the reported outcome.',
    highlight: 'Prospective clients began enquiring through organic search.',
    role: 'SEO and content strategy through Urban Tech',
    context: 'The Film Nepal needed a stronger digital presence so prospective clients could discover its work through search.',
    decisions: ['Research the terms prospective clients use.', 'Align website content with the intent behind those searches.', 'Make the path from discovery to enquiry clear.'],
    outcome: 'Following the work, prospective clients began approaching The Film Nepal organically. This is a qualitative outcome reported by Madhyam.',
    diagram: ['Search discovery', 'Relevant content', 'Inbound enquiry'],
  },
  {
    slug: 'nightvision',
    name: 'Night Vision International',
    initials: 'NVI',
    field: 'Cross-market marketing',
    title: 'Coordinating marketing across Nepal and Australia',
    summary: 'Integrated search, content, and paid activity across two markets with different audiences and priorities.',
    role: 'Digital Marketing Specialist',
    context: 'Night Vision International’s marketing covered distinct Nepal and Australia audiences, along with both B2B and consumer priorities.',
    decisions: ['Plan separate content calendars for the two markets.', 'Coordinate search and paid activity around each market’s priorities.', 'Work with content, design, and sales to align day-to-day execution.'],
    outcome: 'The work covered SEO, paid campaigns, and team coordination across both markets. Quantitative outcomes are omitted pending evidence.',
    diagram: ['Market priorities', 'Coordinated execution', 'Channel reporting'],
  },
  {
    slug: 'the-british-college',
    name: 'The British College',
    initials: 'TBC',
    field: 'Education marketing',
    title: 'Connecting search and campaign content for admissions',
    summary: 'SEO and content support for higher education acquisition through E-Works.',
    role: 'SEO and Content Executive through E-Works',
    context: 'Education marketing needs to answer the questions students and parents ask as they evaluate programs.',
    decisions: ['Research the queries prospective students use.', 'Refine page structure and content to answer those questions.', 'Coordinate organic content and paid campaign copy with the wider team.'],
    outcome: 'I supported a coordinated admissions campaign through search-led content and paid creative. The case describes the contribution without attributing enrolment figures.',
    diagram: ['Audience research', 'Admissions content', 'Campaign support'],
  },
] as const;

export const capabilities = [
  { title: 'Be easier to find', category: 'Search & content', detail: 'Identify the searches that matter, set technical priorities, and give customers useful content at each decision point.' },
  { title: 'Give campaigns a clear job', category: 'Campaign strategy', detail: 'Define who the offer is for, what the creative needs to communicate, and what visitors should do after the click.' },
  { title: 'Know what leads to enquiries', category: 'Measurement & conversion', detail: 'Connect website actions, channel reporting, and enquiry quality so the next decision has a reliable basis.' },
] as const;

export const stages = [
  { title: 'Audit', detail: 'Find where customers discover the business and where opportunities are lost.', point: [70, 292] },
  { title: 'Plan', detail: 'Choose the audience, proposition, and market priorities.', point: [192, 247] },
  { title: 'Build foundations', detail: 'Prepare the website, search architecture, and measurement.', point: [303, 212] },
  { title: 'Execute', detail: 'Launch coordinated content and campaigns.', point: [434, 193] },
  { title: 'Optimise', detail: 'Use lead quality and channel evidence to improve the work.', point: [581, 166] },
  { title: 'Scale', detail: 'Invest in improvements the business can sustain.', point: [670, 136] },
] as const;

export const HOME_FAQS: readonly FaqItem[] = [
  {
    id: 'faq-business-types',
    order: 1,
    published: true,
    page: '/',
    question: 'What kinds of businesses do you work with?',
    answer: 'I work with B2B and D2C brands, e-commerce businesses, and organisations that want a clearer plan for search, content, or paid campaigns.',
  },
  {
    id: 'faq-single-service',
    order: 2,
    published: true,
    page: '/',
    question: 'Can we start with one service?',
    answer: 'Yes. We can focus on SEO, social media, or performance marketing and agree on what that channel needs to achieve.',
  },
  {
    id: 'faq-after-brief',
    order: 3,
    published: true,
    page: '/',
    question: 'What happens after I send a brief?',
    answer: 'I review your goal, current marketing, and any constraints you’ve shared. We can then discuss where the work should start and what it would involve.',
  },
  {
    id: 'faq-measurement',
    order: 4,
    published: true,
    page: '/',
    question: 'How do you measure progress?',
    answer: 'That depends on the goal. I look at signals such as search visibility, qualified enquiries, or conversion rates and use them to decide what to improve next.',
  },
  {
    id: 'faq-remote-collaboration',
    order: 5,
    published: true,
    page: '/',
    question: 'Can we work together remotely?',
    answer: 'Yes. I’m based in Lalitpur, Nepal, and can coordinate projects remotely across markets.',
  },
] as const;

export const SERVICES_FAQS: readonly FaqItem[] = [
  {
    id: 'services-faq-seo-timeline',
    order: 1,
    published: true,
    page: '/services',
    question: 'How long does SEO take to produce measurable results?',
    answer: 'Technical fixes and on-page improvements can improve crawlability and impressions within weeks, while compounding organic rankings and steady enquiries typically build over 3 to 6 months depending on competition and site history.',
  },
  {
    id: 'services-faq-seo-vs-ads',
    order: 2,
    published: true,
    page: '/services',
    question: 'Should we invest in SEO, social media, or paid ads first?',
    answer: 'It depends on your timeline and offer clarity. Paid ads on Meta or Google can test demand and generate enquiries quickly, while SEO builds durable, lower-cost discovery over time. Often the best approach starts with fixing tracking and landing pages, then pairing targeted ads with search foundations.',
  },
  {
    id: 'services-faq-engagement-choice',
    order: 3,
    published: true,
    page: '/services',
    question: 'How do I choose between a Growth Sprint, a Retainer, or Advisory?',
    answer: 'Choose a Focused Growth Sprint if you need a technical audit, landing page overhaul, or initial campaign setup in 4 to 6 weeks. Choose a Monthly Growth Retainer for ongoing SEO, content, and ad optimisation, or Strategic Advisory if your in-house team handles production and needs senior direction.',
  },
  {
    id: 'services-faq-inhouse-team',
    order: 4,
    published: true,
    page: '/services',
    question: 'Can you collaborate with our existing designers, writers, or developers?',
    answer: 'Yes. Because of my computing and software background, I write clear technical specifications for developers alongside practical briefs for designers and content writers so everyone works toward the same conversion goal.',
  },
  {
    id: 'services-faq-reporting',
    order: 5,
    published: true,
    page: '/services',
    question: 'What kind of reporting and measurement is included?',
    answer: 'Every engagement sets up clean GA4, Google Search Console, and conversion tracking first. Monthly reporting focuses on commercial signals—qualified leads, enquiry sources, search intent growth, and clear next-month priorities—rather than vanity impressions.',
  },
] as const;
