import { ArrowUpRight, Compass, Cpu, LineChart, Mail, MapPin, Phone } from 'lucide-react';
import { useEffect, useRef } from 'react';
import madhyamPortrait from '@/assets/images/madhyam-hero-960.webp';
import { PageCta } from '@/components/ui/PageCta';
import { PageHero } from '@/components/ui/PageHero';
import { CORE_SKILLS, CV_STATS, EDUCATION, EXPERIENCE, TOOLS } from '@/data/experience';
import { CONTACT_EMAIL, CONTACT_PHONES, LINKEDIN_URL, SITE_CONFIG } from '@/data/site';

const principles = [
  {
    icon: Cpu,
    title: 'Technical foundations first',
    detail: 'My background in BSc (Hons) Computing and software development means I diagnose crawlability, site architecture, and tracking cleanly before scaling spend.',
  },
  {
    icon: Compass,
    title: 'Channel alignment over silos',
    detail: 'SEO, social media, and paid campaigns perform dramatically better when they reinforce one clear proposition and landing experience.',
  },
  {
    icon: LineChart,
    title: 'Evidence over vanity metrics',
    detail: 'Impressions mean little without pipeline. I measure qualified enquiries, conversion paths, and commercial impact to decide what to scale next.',
  },
] as const;

export function AboutPage() {
  const timelineRef = useRef<HTMLDivElement>(null);
  const orbRef = useRef<HTMLSpanElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const timeline = timelineRef.current;
    const orb = orbRef.current;
    const progressLine = progressRef.current;
    if (!timeline || !orb || !progressLine) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const rect = timeline.getBoundingClientRect();
      const trackTop = 26;
      const trackBottom = Math.max(trackTop + 1, rect.height - 26);
      const trackSpan = trackBottom - trackTop;

      if (reduced.matches) {
        orb.style.transform = `translate3d(0, ${trackTop}px, 0)`;
        progressLine.style.transform = 'scaleY(0)';
        return;
      }

      // Anchor point sits comfortably around 42% down the viewport so the orange circle glides down smoothly as you read
      const anchorY = window.innerHeight * 0.42;
      const rawOffset = anchorY - (rect.top + trackTop);
      const clamped = Math.max(0, Math.min(trackSpan, rawOffset));
      const ratio = trackSpan > 0 ? clamped / trackSpan : 0;

      orb.style.transform = `translate3d(0, ${trackTop + clamped}px, 0)`;
      progressLine.style.transform = `scaleY(${ratio.toFixed(4)})`;

      const items = timeline.querySelectorAll<HTMLElement>('.route-timeline-item');
      for (const item of items) {
        const dotTop = item.offsetTop + 26;
        item.dataset.passed = dotTop <= trackTop + clamped + 8 ? 'true' : 'false';
      }
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    reduced.addEventListener('change', schedule);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      reduced.removeEventListener('change', schedule);
    };
  }, []);

  return (
    <div className="interior-page">
      <div className="editorial-container">
        <PageHero
          label="About Madhyam"
          title={<>Computing roots. <em>Strategic marketing.</em></>}
          description="I’m Madhyam Bimal Shakya—a digital marketing strategist based in Lalitpur, Nepal, helping organisations turn search visibility and coordinated campaigns into consistent enquiries."
        />

        <section className="about-profile-grid" aria-label="Introduction and profile">
          <figure className="about-portrait-card">
            <img src={madhyamPortrait} width={960} height={1104} alt="Portrait of Madhyam Shakya, Digital Marketing Strategist based in Lalitpur, Nepal" loading="eager" decoding="async" />
            <figcaption className="about-portrait-caption">
              <strong>{SITE_CONFIG.fullName}</strong>
              <span><MapPin size={13} aria-hidden style={{ display: 'inline', verticalAlign: '-2px', marginRight: 4 }} />{SITE_CONFIG.location}</span>
            </figcaption>
          </figure>

          <div className="about-bio-col">
            <p className="editorial-label">Background</p>
            <h2>Bridging technical depth with <em>commercial growth.</em></h2>
            <p>
              I started in software development and computing before moving into search engine optimisation, content strategy, and cross-market campaign management. That technical foundation lets me look past surface-level marketing advice and fix the underlying structure—how websites are indexed, how offers are positioned, and how conversions are measured.
            </p>
            <p>
              Over the past 3+ years, I’ve worked across Nepal, Australia, the UK, and Dubai with higher education institutions, B2B product companies, IT firms, digital media, and social-impact organisations.
            </p>

            <div className="about-stats-row" aria-label="Experience highlights">
              {CV_STATS.map((stat) => (
                <div key={stat.label} className="about-stat-box">
                  <strong>{stat.value}</strong>
                  <span>{stat.label}</span>
                </div>
              ))}
            </div>

            <div className="about-direct-strip" aria-label="Direct contact links">
              <a href={`mailto:${CONTACT_EMAIL}`}>
                <Mail size={15} aria-hidden /> {CONTACT_EMAIL}
              </a>
              <a href={CONTACT_PHONES[0].href}>
                <Phone size={15} aria-hidden /> {CONTACT_PHONES[0].display} / {CONTACT_PHONES[1].display}
              </a>
              <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">
                LinkedIn <ArrowUpRight size={15} aria-hidden />
              </a>
            </div>
          </div>
        </section>

        <section className="interior-section" aria-labelledby="experience-heading">
          <header className="interior-section-head">
            <p className="editorial-label">Career route</p>
            <h2 id="experience-heading">Experience, capabilities & <em>credentials.</em></h2>
            <p>A progression from software engineering and technical SEO to cross-market digital marketing strategy.</p>
          </header>

          <div className="about-timeline-grid">
            <div className="route-timeline" ref={timelineRef} aria-label="Work experience timeline">
              <span className="route-timeline-progress" ref={progressRef} aria-hidden="true" />
              <span className="route-timeline-orb" ref={orbRef} aria-hidden="true" />
              {EXPERIENCE.map((item) => (
                <article key={item.id} className="route-timeline-item" data-current={item.isCurrent ? 'true' : undefined}>
                  <div className="route-timeline-head">
                    <h3>{item.role}</h3>
                    <span className="route-timeline-period">{item.period}</span>
                  </div>
                  <p className="route-timeline-company">
                    {item.company}{item.location ? ` · ${item.location}` : ''}
                  </p>
                  <p>{item.summary}</p>
                  {item.highlights && item.highlights.length > 0 && (
                    <div className="route-timeline-tags">
                      {item.highlights.map((highlight) => <span key={highlight}>{highlight}</span>)}
                    </div>
                  )}
                </article>
              ))}
            </div>

            <aside className="about-side-stack">
              <div className="about-panel">
                <h3>Core proficiency</h3>
                <div className="skill-bar-list">
                  {CORE_SKILLS.map((skill) => (
                    <div key={skill.name} className="skill-bar-item">
                      <div className="skill-bar-meta">
                        <span>{skill.name}</span>
                        <span>{skill.level} · {skill.percent}%</span>
                      </div>
                      <div className="skill-bar-track" role="progressbar" aria-valuenow={skill.percent} aria-valuemin={0} aria-valuemax={100} aria-label={skill.name}>
                        <div className="skill-bar-fill" style={{ width: `${skill.percent}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="about-panel">
                <h3>Tools & platforms</h3>
                <div className="tools-chip-grid">
                  {TOOLS.map((tool) => <span key={tool}>{tool}</span>)}
                </div>
              </div>

              <div className="about-panel">
                <h3>Education</h3>
                <div className="education-list">
                  {EDUCATION.map((edu) => (
                    <div key={edu.degree} className="education-item">
                      <strong>{edu.degree}</strong>
                      <span>{edu.detail}</span>
                    </div>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </section>

        <section className="interior-section" aria-labelledby="principles-heading">
          <header className="interior-section-head">
            <p className="editorial-label">Working philosophy</p>
            <h2 id="principles-heading">How I think about <em>digital growth.</em></h2>
            <p>Three standards that guide every audit, campaign, and client partnership.</p>
          </header>

          <div className="principles-grid">
            {principles.map(({ icon: Icon, title, detail }) => (
              <article key={title} className="principle-card">
                <span className="growth-arch-icon" aria-hidden="true"><Icon size={20} /></span>
                <h3>{title}</h3>
                <p>{detail}</p>
              </article>
            ))}
          </div>
        </section>

        <PageCta
          variant="light"
          eyebrow="Work together"
          title={<>Looking for a strategist who <em>owns the details?</em></>}
          description="Share what you’re building and where your marketing needs sharper focus. I’ll reply within 24 hours."
          primary={{ label: 'Discuss a project', to: '/contact' }}
          secondary={{ label: 'Explore selected work', to: '/work' }}
        />
      </div>
    </div>
  );
}
