import koshish from '@/assets/logos/koshish.webp';
import jfp from '@/assets/logos/just-futures-pahal.webp';
import techieIt from '@/assets/logos/techie-it.svg';
import theFilmNepal from '@/assets/logos/the-film-nepal.png';
import glideEducation from '@/assets/logos/glide-education.png';
import nightvision from '@/assets/logos/nightvision.png';
import twcLondon from '@/assets/logos/twc-london.png';
import theBritishCollege from '@/assets/logos/the-british-college.png';

export const BRAND_LOGOS: Readonly<Partial<Record<string, string>>> = {
  'techie-it': techieIt,
  'the-film-nepal': theFilmNepal,
  'glide-education': glideEducation,
  nightvision,
  'nv-nightvision': nightvision,
  'twc-london': twcLondon,
  'the-british-college': theBritishCollege,
  koshish,
  'just-futures-pahal': jfp,
};

export interface CompanyItem {
  key: string;
  name: string;
  initials: string;
  niche: string;
  market: string;
}

export const COMPANIES: readonly CompanyItem[] = [
  { key: 'techie-it', name: 'Techie IT', initials: 'TI', niche: 'IT & Technology', market: 'Nepal' },
  { key: 'the-film-nepal', name: 'The Film Nepal', initials: 'TFN', niche: 'Media & Entertainment', market: 'Nepal' },
  { key: 'glide-education', name: 'Glide Education', initials: 'GE', niche: 'Education Consultancy', market: 'Nepal & Global' },
  { key: 'nv-nightvision', name: 'NV NightVision', initials: 'NV', niche: 'B2B & Consumer', market: 'Nepal & Australia' },
  { key: 'twc-london', name: 'TWC London', initials: 'TWC', niche: 'Higher Education', market: 'United Kingdom' },
  { key: 'the-british-college', name: 'The British College', initials: 'TBC', niche: 'Higher Education', market: 'Nepal & UK' },
  { key: 'koshish', name: 'Koshish', initials: 'K', niche: 'Social Impact & NGO', market: 'Nepal' },
  { key: 'just-futures-pahal', name: 'Just Futures Pahal', initials: 'JFP', niche: 'Social Impact', market: 'Nepal' },
] as const;

export interface ClientItem {
  initials: string;
  name: string;
  niche: string;
}

export const CLIENTS: ClientItem[] = COMPANIES.map(({ initials, name, niche }) => ({
  initials,
  name,
  niche,
}));
