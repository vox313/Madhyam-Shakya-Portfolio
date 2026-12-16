export const CONTACT_EMAIL = 'madhyam.growth@gmail.com';

export const CONTACT_SERVICES = [
  { id: 'seo', label: 'SEO & content', previous: ['Search Engine Optimisation (SEO)', 'Content Strategy & Consulting'] },
  { id: 'social', label: 'Social media', previous: ['Social Media Marketing'] },
  { id: 'paid', label: 'Paid ads', previous: ['Performance Marketing (Meta & Google Ads)'] },
  { id: 'audit', label: 'Audit & strategy', previous: ['Full-Funnel Growth Strategy', 'Marketing & Technical Audit', 'Analytics & Conversion Tracking'] },
  { id: 'unsure', label: 'Not sure yet', previous: ['Other / Not Sure Yet'] },
] as const;

export const CONTACT_LIMITS = {
  name: 100,
  email: 254,
  company: 150,
  phone: 32,
  website: 400,
  message: 3000,
} as const;

export function getContactService(value: string | null) {
  return CONTACT_SERVICES.find(({ id, label, previous }) =>
    id === value || label === value || previous.some((entry) => entry === value),
  );
}
