import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHero } from '@/components/ui/PageHero';

export function NotFoundPage() {
  return (
    <div className="interior-page">
      <div className="editorial-container">
        <PageHero
          label="404"
          title="Page not found"
          description="This page may have moved or no longer exists. Head back to the homepage to explore Madhyam’s work and services."
        >
          <Link className="editorial-button" to="/">
            Go to the homepage <ArrowRight size={17} aria-hidden />
          </Link>
        </PageHero>
      </div>
    </div>
  );
}
