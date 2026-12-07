import { ArrowDown, ArrowUpRight, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EditorialHero } from '@/components/home/EditorialHero';
import { ExpertiseShowcase } from '@/components/home/ExpertiseShowcase';
import { StrategicAscent } from '@/components/home/StrategicAscent';
import { BrandShowcase } from '@/components/home/BrandShowcase';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { PageCta } from '@/components/ui/PageCta';
import { WorkDiagram } from '@/components/ui/WorkDiagram';
import { InsightCard } from '@/components/ui/InsightCard';
import { HOME_FAQS, work } from '@/data/portfolio';
import { insights } from '@/data/insights';
import { contactWhatsApp } from '@/data/site';
import { filterValidFaqs } from '@/lib/seo/generateStructuredData';

const [flagship, ...supportingWork] = work;
const visibleFaqs = filterValidFaqs(HOME_FAQS);

export function HomePage() {
  return (
    <div className="editorial-home">
      <EditorialHero />
      <ExpertiseShowcase />

      <section className="editorial-container portfolio-work portfolio-section" id="work" tabIndex={-1} aria-labelledby="work-heading">
        <header className="portfolio-section-intro selected-work-heading">
          <p className="editorial-label">Selected work</p>
          <h2 id="work-heading">Strategy in <em>practice.</em></h2>
          <p>Real engagements turning technical search, content, and paid campaigns into inbound enquiries.</p>
        </header>
        <article className="selected-feature">
          <div className="selected-feature-copy">
            <p className="editorial-label">{flagship.field}</p>
            <h3>{flagship.name}</h3>
            <p>{flagship.highlight}</p>
            <Link className="selected-work-link" to={`/work/${flagship.slug}`}>
              Read the case study <span className="selected-work-arrow"><ArrowUpRight size={17} aria-hidden /></span>
            </Link>
          </div>
          <div className="selected-feature-visual">
            <BrandLogo brand={flagship.slug} initials={flagship.initials} alt={`${flagship.name} logo`} />
            <WorkDiagram steps={flagship.diagram} />
          </div>
        </article>
        <ul className="selected-case-list">
          {supportingWork.map(({ slug, name, field, initials }) => (
            <li key={slug}>
              <Link className="selected-case" to={`/work/${slug}`} data-project={slug} aria-labelledby={`case-name-${slug}`}>
                <div className="selected-case-visual">
                  <div className="selected-case-orbits" aria-hidden="true"><i /><i /><i /></div>
                  <BrandLogo brand={slug} initials={initials} alt={`${name} logo`} />
                </div>
                <div className="selected-case-name">
                  <p className="editorial-label">{field}</p>
                  <h3 id={`case-name-${slug}`}>{name}</h3>
                </div>
                <span className="selected-work-arrow"><ArrowUpRight size={18} aria-hidden /></span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="selected-work-handoff">
          <Link className="selected-work-link" to="/work">
            View all work <span className="selected-work-arrow"><ArrowUpRight size={18} aria-hidden /></span>
          </Link>
          <a className="selected-work-link" href="#everest">
            See how I work <span className="selected-work-arrow"><ArrowDown size={18} aria-hidden /></span>
          </a>
        </div>
      </section>

      <StrategicAscent />

      <BrandShowcase />

      <section className="homepage-blog" id="blog" tabIndex={-1} aria-labelledby="homepage-blog-heading">
        <div className="editorial-container">
          <header className="homepage-blog-heading">
            <div className="portfolio-section-intro">
              <p className="editorial-label">Blogs</p>
              <h2 id="homepage-blog-heading">Practical ideas. <em>Better decisions.</em></h2>
              <p>Actionable guides on technical SEO, measurement, and deciding where to focus before scaling spend.</p>
            </div>
            <Link className="editorial-text-link" to="/blogs">All blogs <ArrowUpRight size={16} aria-hidden /></Link>
          </header>
          <div className="homepage-blog-grid">
            {insights.map((article) => <InsightCard key={article.slug} article={article} />)}
          </div>
        </div>
      </section>

      <section className="editorial-container portfolio-section homepage-faq" id="faq" tabIndex={-1} aria-labelledby="faq-heading">
        <header className="portfolio-section-intro">
          <p className="editorial-label">FAQ</p>
          <h2 id="faq-heading">Questions <em>before we start.</em></h2>
          <p>Clear answers on how projects run, what we measure, and how we can work together.</p>
          <Link className="editorial-text-link" to="/contact">Ask me directly <ArrowUpRight size={16} aria-hidden /></Link>
        </header>
        <div className="homepage-faq-list">
          {visibleFaqs.map(({ id, question, answer }, index) => (
            <details name="home-faq" key={id} open={index === 0}>
              <summary><h3>{question}</h3><Plus size={18} aria-hidden /></summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <div className="editorial-container homepage-cta-wrap">
        <PageCta
          id="contact"
          variant="dark"
          eyebrow="Start a conversation"
          title={<>What should your marketing <em>do next?</em></>}
          description="Tell me what you want to improve and what you’ve already tried. We’ll work out where focused strategy will make the biggest difference."
          primary={{ label: 'Discuss a project', to: '/contact' }}
          secondary={
            contactWhatsApp
              ? { label: 'Chat on WhatsApp', to: contactWhatsApp }
              : { label: 'Book a free audit', to: '/book-audit' }
          }
        />
      </div>
    </div>
  );
}
