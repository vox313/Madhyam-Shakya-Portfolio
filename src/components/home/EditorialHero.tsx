import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { SITE_CONFIG } from '@/data/site';
import { CapabilityOrbit } from './CapabilityOrbit';

export function EditorialHero() {
  return (
    <section className="portfolio-opening" aria-labelledby="home-heading">
      <div className="editorial-container editorial-hero">
        <div className="editorial-hero-copy">
          <p className="editorial-label">{SITE_CONFIG.role}</p>
          <h1 className="editorial-display" id="home-heading">
            <span>Strategy</span>{' '}<em>before spend.</em>
          </h1>
          <p className="editorial-lead">
            I’m Madhyam Shakya. I help established businesses decide where to focus,
            build the right digital foundations, and turn visibility into enquiries.
          </p>
          <div className="editorial-actions">
            <a className="editorial-button" href="#work">See selected work <ArrowDown aria-hidden size={17} /></a>
            <a className="editorial-text-link" href="#everest">Explore my approach <ArrowUpRight aria-hidden size={17} /></a>
          </div>
        </div>

        <CapabilityOrbit />
      </div>
    </section>
  );
}
