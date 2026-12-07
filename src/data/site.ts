export interface NavItem {
  label: string;
  to: string;
}

export interface SocialLink {
  label: string;
  href?: string;
}

export const LINKEDIN_URL = 'https://www.linkedin.com/in/madhyamshakya/';
export const CONTACT_EMAIL = 'madhyam.growth@gmail.com';
export const CONTACT_PHONES = [
  { display: '9815353396', href: 'tel:+9779815353396' },
  { display: '9847214863', href: 'tel:+9779847214863' },
] as const;
export const contactWhatsApp = import.meta.env.VITE_WHATSAPP_URL?.trim();

export const SITE_CONFIG = {
  brandName: 'Madhyam',
  fullName: 'Madhyam Shakya',
  role: 'Digital Marketing Strategist',
  location: 'Lalitpur, Nepal',
  email: CONTACT_EMAIL,
  phones: CONTACT_PHONES,
  tagline: 'Turning words into peak rankings.',
  copyrightYear: 2026,
  defaultTitle: 'Madhyam Shakya | Digital Marketing Strategist in Nepal',
  defaultDescription:
    'Madhyam Shakya helps established businesses improve digital visibility and generate enquiries through search, strategy, and measurement.',
  ctaLabel: 'Book Your Free Audit',
  ctaTo: '/book-audit',
} as const;

export const NAV_ITEMS: NavItem[] = [
  { label: 'Work', to: '/work' },
  { label: 'Services', to: '/services' },
  { label: 'About', to: '/about' },
  { label: 'Blogs', to: '/blogs' },
];

export const FOOTER_EXPLORE_LINKS: NavItem[] = [
  { label: 'Work', to: '/work' },
  { label: 'Services', to: '/services' },
  { label: 'About', to: '/about' },
  { label: 'Blogs', to: '/blogs' },
  { label: 'Contact', to: '/contact' },
];

/**
 * Update href values whenever you are ready to connect live profiles.
 * Entries without an href render cleanly as non-clickable text labels.
 */
export const SOCIAL_LINKS: SocialLink[] = [
  { label: 'LinkedIn', href: LINKEDIN_URL },
  { label: 'Email', href: `mailto:${CONTACT_EMAIL}` },
  { label: 'WhatsApp', href: contactWhatsApp },
];

export const CONTACT_DETAILS = [
  { icon: '✉️', label: 'Email', value: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
  { icon: '📞', label: 'Phone', value: '9815353396 / 9847214863', href: 'tel:+9779815353396' },
  { icon: '📍', label: 'Location', value: SITE_CONFIG.location },
  { icon: '⏱️', label: 'Typical reply', value: 'Within 24 hours' },
] as const;

export const INTERESTED_SERVICES = [
  'Search Engine Optimisation (SEO)',
  'Social Media Marketing',
  'Performance Marketing (Meta & Google Ads)',
  'Full-Funnel Growth Strategy',
  'Marketing & Technical Audit',
  'Content Strategy & Consulting',
  'Analytics & Conversion Tracking',
  'Other / Not Sure Yet',
] as const;

export const AUDIT_INDUSTRIES = [
  'NGO / Non-profit',
  'Education',
  'News Portal',
  'SaaS',
  'B2B Product',
  'Entertainment',
  'Other',
] as const;

export const AUDIT_SERVICES = [
  { label: 'Social Media', value: 'Social Media Marketing', icon: '📣' },
  { label: 'SEO', value: 'SEO', icon: '🔍' },
  { label: 'Paid Ads', value: 'Paid Ads', icon: '🎯' },
  { label: 'Content', value: 'Content', icon: '✍️' },
  { label: 'Strategy', value: 'Strategy & Consulting', icon: '🧭' },
  { label: 'Full funnel', value: 'Full Funnel', icon: '🚀' },
] as const;
