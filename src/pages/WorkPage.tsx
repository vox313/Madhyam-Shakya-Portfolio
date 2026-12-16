import { ArrowLeft, ArrowRight, ArrowUpRight, BarChart3, CheckCircle2, Compass, Layers, Search } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CompanyMarquee } from '@/components/home/BrandShowcase';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { PageCta } from '@/components/ui/PageCta';
import { PageHero } from '@/components/ui/PageHero';
import { WorkDiagram } from '@/components/ui/WorkDiagram';
import { work } from '@/data/portfolio';

const categories = ['All', 'Organic search and content', 'Cross-market marketing', 'Education marketing'] as const;

const growthArchitecture = [
  {
    step: '01 · Discovery',
    title: 'Search & Intent Audit',
    detail: 'Map the exact terms decision-makers search and uncover technical or content blockers.',
    icon: Search,
  },
  {
    step: '02 · Architecture',
    title: 'Positioning & Pages',
    detail: 'Structure landing pages and editorial content to answer high-intent questions clearly.',
    icon: Compass,
  },
  {
    step: '03 · Distribution',
    title: 'Coordinated Campaigns',
    detail: 'Align organic content, social messaging, and paid acquisition around one clear offer.',
    icon: Layers,
  },
  {
    step: '04 · Proof',
    title: 'Enquiry Attribution',
    detail: 'Track conversions and lead quality so every next marketing decision is evidence-led.',
    icon: BarChart3,
  },
] as const;

export function WorkPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const filtered = selectedCategory === 'All'
    ? work
    : work.filter((item) => item.field === selectedCategory);
  const [flagship, ...rest] = filtered;

  return (
    <div className="interior-page">
      <div className="editorial-container">
        <PageHero
          label="Selected work"
          title={<>Digital marketing <em>case studies.</em></>}
          description="See the decisions behind projects in organic search, campaigns across Nepal and Australia, and higher education admissions."
        />

        <div className="work-filter-bar" role="group" aria-label="Filter case studies by discipline">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className="work-filter-pill"
              aria-pressed={selectedCategory === category}
              onClick={() => setSelectedCategory(category)}
            >
              {category === 'All' ? 'All case studies' : category}
            </button>
          ))}
        </div>

        <section aria-labelledby="work-category-heading">
          <div className="work-category-head">
            <h2 id="work-category-heading">
              {selectedCategory === 'All' ? 'All case studies' : selectedCategory}
            </h2>
            <span className="work-category-count">
              {filtered.length} {filtered.length === 1 ? 'case study' : 'case studies'}
            </span>
          </div>

          {flagship && (
            <article className="work-featured-card">
              <div className="work-featured-body">
                <p className="editorial-label">{flagship.field}</p>
                <h3>{flagship.name}</h3>
                <p>{flagship.summary}</p>
                <div className="work-tag-row">
                  {flagship.diagram.map((step) => (
                    <span key={step} className="work-tag">{step}</span>
                  ))}
                </div>
                <Link className="selected-work-link" to={`/work/${flagship.slug}`}>
                  Read the full case study <span className="selected-work-arrow"><ArrowUpRight size={17} aria-hidden /></span>
                </Link>
              </div>
              <div className="work-featured-visual">
                <BrandLogo brand={flagship.slug} initials={flagship.initials} alt={`${flagship.name} logo`} />
                <WorkDiagram steps={flagship.diagram} />
              </div>
            </article>
          )}

          {rest.length > 0 && (
            <div className="work-grid">
              {rest.map((project, index) => (
                <article key={project.slug} className="work-card">
                  <div className="work-card-stage" data-tone={index % 2 === 0 ? 'blue' : 'green'}>
                    <BrandLogo brand={project.slug} initials={project.initials} alt={`${project.name} logo`} />
                  </div>
                  <div className="work-card-body">
                    <p className="editorial-label">{project.field}</p>
                    <h3>{project.name}</h3>
                    <p>{project.summary}</p>
                    <div className="work-card-steps" aria-label="Project workflow">
                      {project.diagram.map((step, stepIndex) => (
                        <span key={step}>
                          {step}{stepIndex < project.diagram.length - 1 ? ' → ' : ''}
                        </span>
                      ))}
                    </div>
                    <div className="work-card-footer">
                      <Link className="editorial-text-link" to={`/work/${project.slug}`}>
                        Explore case study <ArrowUpRight size={16} aria-hidden />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <PageCta
          variant="dark"
          eyebrow="Custom Growth Plan"
          title={<>Want a strategy built for <em>your market?</em></>}
          description="Share your website and current acquisition goals. I’ll map out the highest-leverage improvements across search, content, and paid channels."
          primary={{ label: 'Book a free audit', to: '/book-audit' }}
          secondary={{ label: 'Explore services', to: '/services' }}
        />

        <section className="interior-section" aria-labelledby="work-architecture-heading">
          <header className="interior-section-head">
            <p className="editorial-label">Growth architecture</p>
            <h2 id="work-architecture-heading">How every engagement <em>compounds.</em></h2>
            <p>Each project connects search discovery, persuasive content, and clean measurement so growth is repeatable rather than guesswork.</p>
          </header>
          <div className="growth-arch-grid">
            {growthArchitecture.map(({ step, title, detail, icon: Icon }) => (
              <div key={step} className="growth-arch-node">
                <span className="growth-arch-icon" aria-hidden="true"><Icon size={20} /></span>
                <span className="growth-arch-step">{step}</span>
                <h3>{title}</h3>
                <p>{detail}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="interior-section" aria-labelledby="work-companies-heading">
          <header className="interior-section-head">
            <p className="editorial-label">Client roster</p>
            <h2 id="work-companies-heading">Companies I have <em>worked with.</em></h2>
            <p>From higher education institutions in Nepal and the UK to IT, media, and cross-border B2B brands.</p>
          </header>
          <CompanyMarquee />
        </section>

        <PageCta
          variant="light"
          eyebrow="Start a project"
          title={<>Ready to turn visibility into <em>qualified enquiries?</em></>}
          description="Tell me what you’re trying to grow and where things feel stuck. We’ll define a focused, practical starting point."
          primary={{ label: 'Discuss a project', to: '/contact' }}
          secondary={{ label: 'View about & experience', to: '/about' }}
        />
      </div>
    </div>
  );
}

export function WorkDetailPage() {
  const { slug } = useParams();
  const currentIndex = work.findIndex((item) => item.slug === slug);
  const project = currentIndex >= 0 ? work[currentIndex] : undefined;

  if (!project) {
    return (
      <div className="interior-page">
        <div className="editorial-container">
          <PageHero
            label="404"
            title="Case study not found"
            description="This case study may have moved. Browse all selected work instead."
          >
            <Link className="editorial-button" to="/work">Back to work <ArrowRight size={17} aria-hidden /></Link>
          </PageHero>
        </div>
      </div>
    );
  }

  const nextProject = work[(currentIndex + 1) % work.length];
  const prevProject = work[(currentIndex - 1 + work.length) % work.length];
  const inquiry = { label: 'Discuss a similar project', to: '/contact' };

  return (
    <div className="interior-page">
      <div className="editorial-container">
        <PageHero
          label={project.field}
          title={project.title}
          description={project.summary}
          backLink={{ label: 'All selected work', to: '/work' }}
          action={inquiry}
        />

        <article className="case-detail-layout">
          <div className="case-detail-card">
            <section className="case-detail-block">
              <h2>The challenge</h2>
              <p>{project.context}</p>
            </section>
            <section className="case-detail-block">
              <h2>Strategy and execution</h2>
              <ul>
                {project.decisions.map((decision) => (
                  <li key={decision}>
                    <CheckCircle2 size={18} aria-hidden />
                    <span>{decision}</span>
                  </li>
                ))}
              </ul>
            </section>
            <section className="case-detail-block">
              <h2>Outcome</h2>
              <p>{project.outcome}</p>
            </section>
          </div>

          <aside className="case-detail-aside">
            <div className="case-meta-box">
              <BrandLogo brand={project.slug} initials={project.initials} alt={`${project.name} logo`} />
              <dl>
                <div className="case-meta-row">
                  <dt>Organisation</dt>
                  <dd>{project.name}</dd>
                </div>
                <div className="case-meta-row">
                  <dt>My role</dt>
                  <dd>{project.role}</dd>
                </div>
                <div className="case-meta-row">
                  <dt>Focus area</dt>
                  <dd>{project.field}</dd>
                </div>
              </dl>
            </div>
            <WorkDiagram steps={project.diagram} />
          </aside>
        </article>

        <nav className="case-detail-nav" aria-label="More case studies">
          <Link className="editorial-text-link" to={`/work/${prevProject.slug}`}>
            <ArrowLeft size={16} aria-hidden /> Previous: {prevProject.name}
          </Link>
          <Link className="editorial-text-link" to={`/work/${nextProject.slug}`}>
            Next: {nextProject.name} <ArrowRight size={16} aria-hidden />
          </Link>
        </nav>

        <PageCta
          variant="light"
          eyebrow="Work together"
          title={<>Have a similar challenge <em>in your business?</em></>}
          description="Share your website and objectives, and let’s map out a clear strategy built around real enquiries."
          primary={inquiry}
          secondary={{ label: project.relatedService.label, to: project.relatedService.path }}
        />
      </div>
    </div>
  );
}
