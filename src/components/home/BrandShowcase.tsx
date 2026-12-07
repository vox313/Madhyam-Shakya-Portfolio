import { BRAND_LOGOS, COMPANIES } from '@/data/clients';

export function CompanyMarquee() {
  return (
    <div className="company-marquee" aria-label="Companies I have worked with">
      <div className="company-marquee-track">
        {[0, 1].map((copy) => (
          <ul key={copy} className="company-marquee-list" aria-hidden={copy === 1}>
            {COMPANIES.map((company) => {
              const src = BRAND_LOGOS[company.key];
              return (
                <li key={`${copy}-${company.key}`} className="company-marquee-card" title={company.name}>
                  {src ? (
                    <img
                      src={src}
                      alt={`${company.name} logo`}
                      loading="lazy"
                      decoding="async"
                      data-logo={company.key}
                    />
                  ) : (
                    <span>{company.name}</span>
                  )}
                </li>
              );
            })}
          </ul>
        ))}
      </div>
    </div>
  );
}

export function BrandShowcase() {
  return (
    <section className="editorial-container portfolio-section brand-showcase" id="brands" tabIndex={-1} aria-labelledby="brand-heading">
      <header className="portfolio-section-intro">
        <p className="editorial-label">Trusted partnerships</p>
        <h2 id="brand-heading">Companies I have <em>worked with.</em></h2>
        <p>Organisations across technology, higher education, media, and cross-market B2B growth.</p>
      </header>
      <CompanyMarquee />
    </section>
  );
}
