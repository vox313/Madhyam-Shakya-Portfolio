export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  location?: string;
  isCurrent?: boolean;
  mutedDot?: boolean;
  summary: string;
  highlights?: string[];
}

export interface EducationItem {
  icon: string;
  degree: string;
  detail: string;
}

export interface CvStat {
  value: string;
  label: string;
}

export const CV_STATS: CvStat[] = [
  { value: '3+', label: 'years experience' },
  { value: '4', label: 'markets supported' },
  { value: '6+', label: 'industries served' },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: 'nightvision',
    role: 'Digital Marketing Specialist',
    company: 'Night Vision International',
    period: 'Apr 2026 — Present',
    isCurrent: true,
    summary:
      'Coordinate search, content, and paid marketing across Nepal and Australia, working across design, content, and sales.',
  },
  {
    id: 'eworks',
    role: 'SEO & Content Executive',
    company: 'E-works',
    period: 'Jan 2025 — Apr 2026',
    location: 'Kathmandu',
    summary:
      'Developed search-led content and campaign copy for education and service brands, including work on admissions campaigns.',
    highlights: [
      '🎓 Supported The British College admissions campaigns',
      '📈 Developed search-led content and paid campaign copy',
    ],
  },
  {
    id: 'just-futures',
    role: 'Digital Dignity Officer',
    company: 'Just Futures Pahal',
    period: '2025',
    summary: 'Coordinated website updates, CMS and Moodle administration, and digital communications.',
  },
  {
    id: 'urban-tech',
    role: 'SEO trainee to Content Strategist',
    company: 'Urban Tech',
    period: 'Sep 2022 — Jun 2024',
    location: 'Kathmandu',
    summary:
      'Progressed from SEO training to content strategy, contributing to research, on-page improvements, and internal linking for media and software companies.',
    highlights: [
      '🎬 Supported organic enquiries for The Film Nepal',
      '⚙️ SEO foundations & internal linking',
    ],
  },
  {
    id: 'channakya',
    role: '.NET Developer Intern',
    company: 'Channakya Software',
    period: 'Jul 2022 — Sep 2022',
    mutedDot: true,
    summary:
      'Where the computing degree met the real world — ASP.NET MVC, Entity Framework & SQL. The technical foundation that still sharpens my marketing today.',
  },
];

export const EDUCATION: EducationItem[] = [
  {
    icon: '🎓',
    degree: 'MBA in progress',
    detail: 'Master of Business Administration',
  },
  {
    icon: '💻',
    degree: 'BSc (Hons) Computing',
    detail: "Bachelor's with Honours",
  },
];

export const CORE_SKILLS = [
  { name: 'SEO & content strategy', detail: 'Technical audits, keyword research, and content planning.' },
  { name: 'Social media marketing', detail: 'Audience research, messaging, and editorial calendars.' },
  { name: 'Paid campaigns', detail: 'Meta and Google Ads, creative testing, and conversion tracking.' },
  { name: 'Analytics & reporting', detail: 'GA4, search performance, and enquiry measurement.' },
] as const;

export const TOOLS = [
  'GA4',
  'Search Console',
  'Ahrefs',
  'Meta Ads',
  'Google Ads',
  'Canva',
  'WordPress',
  'Meta Suite',
] as const;
