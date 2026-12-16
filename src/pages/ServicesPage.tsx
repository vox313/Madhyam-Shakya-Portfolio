import { ArrowRight, ArrowUpRight, CheckCircle2, PanelsTopLeft, Plus, Search, SlidersHorizontal, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { PageCta } from '@/components/ui/PageCta';
import { PageHero } from '@/components/ui/PageHero';
import { expertise } from '@/data/expertise';
import { insights } from '@/data/insights';
import { capabilities, SERVICES_FAQS, work } from '@/data/portfolio';
import { filterValidFaqs } from '@/lib/seo/generateStructuredData';

const visibleServiceFaqs = filterValidFaqs(SERVICES_FAQS);

const serviceIcons = {
  seo: Search,
  'social-media-marketing': PanelsTopLeft,
  'performance-marketing': SlidersHorizontal,
} as const;

const serviceToDropdown = {
  seo: 'Search Engine Optimisation (SEO)',
  'social-media-marketing': 'Social Media Marketing',
  'performance-marketing': 'Performance Marketing (Meta & Google Ads)',
} as const;

const capabilityDeliverables = [
  [
    'Technical crawl, indexing & Core Web Vitals audit',
    'High-intent keyword & competitor opportunity map',
    'Conversion-oriented page structure & internal linking',
  ],
  [
    'Clear audience segmentation & offer positioning',
    'Platform-native creative & landing page alignment',
    'Structured campaign testing for Meta & Google Ads',
  ],
  [
    'GA4, Search Console & conversion event instrumentation',
    'Enquiry quality tracking tied to acquisition channels',
    'Monthly reporting focused on business decisions, not vanity metrics',
  ],
] as const;

const engagementModels = [
  {
    cadence: '4–6 Weeks',
    label: 'Sprint',
    title: 'Focused Growth Sprint',
    summary: 'Best when you need a rapid turnaround on technical SEO fixes, core landing pages, or a first paid campaign launch.',
    deliverables: [
      'Complete technical & search opportunity blueprint',
      'Priority page rewrites and conversion path fixes',
      'Clean analytics & lead-tracking implementation',
    ],
    serviceParam: 'Marketing & Technical Audit',
    featured: false,
  },
  {
    cadence: 'Ongoing · Most Popular',
    label: 'Partner',
    title: 'Monthly Growth Retainer',
    summary: 'Hands-on execution across search, social, and paid campaigns—continuously refined against actual enquiry quality.',
    deliverables: [
      'Ongoing SEO, content briefs & on-page optimisation',
      'Active Meta & Google Ads testing and budget pacing',
      'Clear monthly pipeline & decision-focused reporting',
    ],
    serviceParam: 'Full-Funnel Growth Strategy',
    featured: true,
  },
  {
    cadence: 'Advisory',
    label: 'Guidance',
    title: 'Strategic Advisory & QA',
    summary: 'Built for businesses with an in-house marketing or design team that needs senior strategy, structure, and review.',
    deliverables: [
      'Quarterly channel roadmap & priority matrix',
      'Bi-weekly strategy reviews and campaign QA',
      'Direct playbook support for writers and designers',
    ],
    serviceParam: 'Content Strategy & Consulting',
    featured: false,
  },
] as const;

const ninetyDayHorizon = [
  {
    window: 'Days 01 – 30',
    title: 'Diagnostics & Tracking Clarity',
    detail: 'Uncover technical leaks, fix conversion tracking in GA4, and lock in the highest-intent search and campaign priorities.',
  },
  {
    window: 'Days 31 – 60',
    title: 'Focused Rollout & Testing',
    detail: 'Ship improved service pages, publish intent-led content, and run structured creative and audience tests.',
  },
  {
    window: 'Days 61 – 90',
    title: 'Attribution & Compounding Scale',
    detail: 'Double down on the keywords, messages, and campaigns generating real enquiries while trimming wasted effort.',
  },
] as const;

export function ServicesPage() {
  const [activeCapability, setActiveCapability] = useState(0);
  const currentCapability = capabilities[activeCapability];

  return (
    <div className="interior-page">
      <div className="editorial-container">
        <PageHero
          label="Services & expertise"
          title={<>Growth systems built for <em>clarity and scale.</em></>}
          description="Digital marketing consulting across SEO, social media, and paid campaigns. Choose what to improve and how to measure progress."
          action={{ label: 'Book a free audit', to: '/book-audit' }}
        />

        <section aria-label="Core service pillars">
          <div className="services-pillar-grid">
            {expertise.map((service, index) => {
              const Icon = serviceIcons[service.slug];
              const prefill = encodeURIComponent(serviceToDropdown[service.slug]);
              return (
                <article key={service.slug} className="service-pillar-card">
                  <div className="service-pillar-top">
                    <span className="service-pillar-icon" aria-hidden="true"><Icon size={22} /></span>
                    <span className="service-pillar-num">0{index + 1}</span>
                  </div>
                  <p className="editorial-label">{service.category}</p>
                  <h2>{service.title}</h2>
                  <p>{service.description}</p>
                  <ul className="service-topic-list" aria-label={`${service.title} focus areas`}>
                    {service.topics.map((topic) => <li key={topic}>{topic}</li>)}
                  </ul>
                  <ul className="service-pillar-steps">
                    {service.approach.map((step) => (
                      <li key={step}>
                        <CheckCircle2 size={15} aria-hidden />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="service-pillar-actions">
                    <Link className="editorial-text-link" to={`/services/${service.slug}`}>
                      {service.cta} <ArrowUpRight size={16} aria-hidden />
                    </Link>
                    <Link className="work-filter-pill" to={`/contact?service=${prefill}`}>
                      Inquire
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <PageCta
          variant="dark"
          eyebrow="Free Diagnostic"
          title={<>Not sure which channel to <em>prioritise first?</em></>}
          description="Share your website and current marketing setup. I’ll help identify what to fix first and what a focused sprint could cover."
          primary={{ label: 'Book a free audit', to: '/book-audit' }}
          secondary={{ label: 'View selected work', to: '/work' }}
        />

        <section className="interior-section" aria-labelledby="capabilities-heading">
          <header className="interior-section-head">
            <p className="editorial-label">Connected capabilities</p>
            <h2 id="capabilities-heading">How strategy connects to <em>enquiries.</em></h2>
            <p>Select a pillar below to see the exact foundations and deliverables that turn traffic into measurable pipeline.</p>
          </header>

          <div className="capability-tabs">
            <div className="capability-tab-list" role="group" aria-label="Marketing capabilities">
              {capabilities.map((cap, index) => (
                <div
                  key={cap.title}
                  className="capability-tab-btn"
                  data-selected={activeCapability === index ? 'true' : undefined}
                >
                  <span className="editorial-label">0{index + 1} · {cap.category}</span>
                  <h3 className="capability-tab-heading">
                    <button
                      type="button"
                      className="capability-tab-trigger"
                      aria-pressed={activeCapability === index}
                      onClick={() => setActiveCapability(index)}
                    >
                      {cap.title}
                    </button>
                  </h3>
                </div>
              ))}
            </div>

            <div className="capability-tab-panel" aria-live="polite">
              <p className="editorial-label">{currentCapability.category}</p>
              <p className="capability-panel-title">{currentCapability.title}</p>
              <p>{currentCapability.detail}</p>
              <ul className="capability-outcomes">
                {capabilityDeliverables[activeCapability].map((item) => (
                  <li key={item}>
                    <Sparkles size={16} aria-hidden />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="interior-section" aria-labelledby="engagement-heading">
          <header className="interior-section-head">
            <p className="editorial-label">Engagement models</p>
            <h2 id="engagement-heading">Flexible ways to <em>work together.</em></h2>
            <p>Choose the structure that fits your team and timeline—paired with clear deliverables across your first 90 days.</p>
          </header>

          <div className="engagement-grid">
            {engagementModels.map((model) => (
              <article key={model.title} className="engagement-card" data-featured={model.featured ? 'true' : undefined}>
                <div className="engagement-meta">
                  <span className="editorial-label">{model.label}</span>
                  <span className="engagement-cadence">{model.cadence}</span>
                </div>
                <h3>{model.title}</h3>
                <p>{model.summary}</p>
                <ul className="engagement-deliverables">
                  {model.deliverables.map((item) => (
                    <li key={item}>
                      <CheckCircle2 size={15} aria-hidden />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <div className="engagement-card-foot">
                  <Link className="editorial-text-link" to={`/contact?service=${encodeURIComponent(model.serviceParam)}`}>
                    Discuss this model <ArrowUpRight size={16} aria-hidden />
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <div className="horizon-strip" aria-label="First 90 days deliverables">
            {ninetyDayHorizon.map((phase) => (
              <div key={phase.window} className="horizon-card">
                <span>{phase.window}</span>
                <h3>{phase.title}</h3>
                <p>{phase.detail}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="interior-section homepage-faq services-faq" id="services-faq" tabIndex={-1} aria-labelledby="services-faq-heading">
          <header className="portfolio-section-intro">
            <p className="editorial-label">Services FAQ</p>
            <h2 id="services-faq-heading">Questions about <em>my services.</em></h2>
            <p>Practical answers on SEO timelines, paid campaigns, engagement options, and how results are measured.</p>
            <Link className="editorial-text-link" to="/contact">Ask me directly <ArrowUpRight size={16} aria-hidden /></Link>
          </header>
          <div className="homepage-faq-list">
            {visibleServiceFaqs.map(({ id, question, answer }, index) => (
              <details name="services-faq" key={id} open={index === 0}>
                <summary><h3>{question}</h3><Plus size={18} aria-hidden /></summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <PageCta
          variant="light"
          eyebrow="Let’s build"
          title={<>Ready to put a clear <em>growth plan</em> in motion?</>}
          description="Whether you need technical SEO, performance campaigns, or a full-funnel strategy, let’s discuss what your business needs next."
          primary={{ label: 'Discuss a project', to: '/contact' }}
          secondary={{ label: 'Meet Madhyam', to: '/about' }}
        />
      </div>
    </div>
  );
}

export function ServiceDetailPage() {
  const { slug } = useParams();
  const service = expertise.find((entry) => entry.slug === slug);

  if (!service) {
    return (
      <div className="interior-page">
        <div className="editorial-container">
          <PageHero
            label="404"
            title="Service not found"
            description="This service page may have moved. Browse all digital marketing services instead."
          >
            <Link className="editorial-button" to="/services">All services <ArrowRight size={17} aria-hidden /></Link>
          </PageHero>
        </div>
      </div>
    );
  }

  const related = work.filter((project) => service.cases.some((entry) => entry === project.slug));
  const guide = insights.find((article) => article.relatedService.path === `/services/${service.slug}`);
  const prefill = encodeURIComponent(serviceToDropdown[service.slug]);
  const inquiry = { label: `Discuss ${service.label}`, to: `/contact?service=${prefill}` };

  return (
    <div className="interior-page">
      <div className="editorial-container">
        <PageHero
          label={service.category}
          title={service.title}
          description={service.description}
          backLink={{ label: 'All services', to: '/services' }}
          action={inquiry}
        >
          <ul className="service-topic-list" aria-label="Key topics">
            {service.topics.map((topic) => <li key={topic}>{topic}</li>)}
          </ul>
        </PageHero>

        <div className="case-detail-layout">
          <div className="case-detail-card">
            <section className="case-detail-block">
              <h2>How I approach {service.label.toLowerCase()}</h2>
              <ul>
                {service.approach.map((step) => (
                  <li key={step}>
                    <CheckCircle2 size={18} aria-hidden />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </section>
            <section className="case-detail-block">
              <h2>What the work covers</h2>
              <p>We’ll agree which of these focus areas fits your goals, who owns each step, and what signals to review as the work progresses.</p>
            </section>
          </div>

          <aside className="case-detail-aside">
            <div className="case-meta-box">
              <p className="editorial-label">Related case studies</p>
              {related.map((project) => (
                <Link key={project.slug} to={`/work/${project.slug}`} className="contact-channel-item">
                  <BrandLogo brand={project.slug} initials={project.initials} alt={`${project.name} logo`} />
                  <div className="contact-channel-text">
                    <span>{project.field}</span>
                    <strong>{project.name}</strong>
                  </div>
                  <ArrowUpRight size={16} aria-hidden />
                </Link>
              ))}
            </div>
          </aside>
        </div>

        <PageCta
          variant="light"
          eyebrow={`Start with ${service.label}`}
          title={<>Want to discuss <em>{service.title}?</em></>}
          description="Tell me your goals and current setup—I’ll pre-fill this service in your project brief so we can get straight to specifics."
          primary={inquiry}
          secondary={guide
            ? { label: guide.linkLabel, to: `/blogs/${guide.slug}` }
            : { label: 'Explore all services', to: '/services' }}
        />
      </div>
    </div>
  );
}
