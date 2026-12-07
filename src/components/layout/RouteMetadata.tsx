import { useLocation } from 'react-router-dom';
import { SEOHead } from '@/components/seo/SEOHead';
import { getPageMetadata } from '@/data/seo';

export function RouteMetadata() {
  const { pathname } = useLocation();
  const metadata = getPageMetadata(pathname);
  return <SEOHead metadata={metadata} />;
}
