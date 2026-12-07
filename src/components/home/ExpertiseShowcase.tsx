import { ArrowRight, ArrowUpRight, Compass, Globe2, Layers3, MessageCircle, Search, PanelsTopLeft, SlidersHorizontal } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { expertise } from '@/data/expertise';
import { contactWhatsApp } from '@/data/site';

const panels = [...expertise, {
  slug: 'project', label: 'Work together', category: 'Work together',
  title: 'Not sure where to start?',
  description: 'Tell me what your business needs to improve. We’ll identify where your marketing can make the biggest difference.',
  topics: [], cta: 'Fill in a project brief',
}] as const;

const trust = [
  { title: 'Nepal & international markets', detail: 'Nepal, Australia, the UK, and Dubai', icon: Globe2 },
  { title: 'Multi-industry experience', detail: 'B2B, D2C, and e-commerce', icon: Layers3 },
  { title: 'Strategy-led execution', detail: 'Marketing tied to business objectives', icon: Compass },
] as const;

const transitionHalfWidth = 0.29;

function deckPosition(progress: number) {
  const boundary = Math.round(progress);
  const phase = Math.max(0, Math.min(1, (progress - boundary + transitionHalfWidth) / (2 * transitionHalfWidth)));
  const blend = phase * phase * (3 - 2 * phase);
  return Math.max(0, Math.min(panels.length - 1, boundary - 1 + blend));
}

export function ExpertiseShowcase() {
  const track = useRef<HTMLDivElement>(null);
  const dock = useRef<HTMLDivElement>(null);
  const cards = useRef<HTMLDivElement>(null);
  const [deck, setDeck] = useState(false);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const frame = track.current;
    const sticky = dock.current;
    const surface = cards.current;
    if (!frame || !sticky || !surface) return;
    const media = window.matchMedia('(min-width: 960px) and (min-height: 650px) and (prefers-reduced-motion: no-preference)');
    let pending = 0;
    let previous = -1;
    let currentCard = 0;
    let runway = 0;
    let top = 0;
    const read = () => {
      pending = 0;
      if (!media.matches || runway <= 0 || !Number.isFinite(top)) return;
      const progress = ((top - frame.getBoundingClientRect().top) / runway) * panels.length;
      const position = deckPosition(progress);
      if (position === previous) return;
      previous = position;
      surface.style.setProperty('--deck-position', position.toFixed(4));
      const next = Math.round(position);
      if (next !== currentCard) {
        currentCard = next;
        setActive(next);
      }
    };
    const queue = () => { if (!pending) pending = window.requestAnimationFrame(read); };
    const measure = () => {
      runway = frame.clientHeight - sticky.clientHeight;
      top = Number.parseFloat(getComputedStyle(sticky).top);
      queue();
    };
    const sync = () => { setDeck(media.matches); measure(); };
    const sizes = new ResizeObserver(measure);
    sizes.observe(frame);
    sizes.observe(sticky);
    sync();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', measure);
    media.addEventListener('change', sync);
    return () => {
      window.cancelAnimationFrame(pending);
      sizes.disconnect();
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', measure);
      media.removeEventListener('change', sync);
    };
  }, []);

  function jump(index: number) {
    const frame = track.current;
    const sticky = dock.current;
    if (!frame || !sticky) return;
    const stickyTop = Number.parseFloat(getComputedStyle(sticky).top);
    const runway = frame.clientHeight - sticky.clientHeight;
    if (!Number.isFinite(stickyTop) || runway <= 0) return;
    const start = window.scrollY + frame.getBoundingClientRect().top - stickyTop;
    window.scrollTo({ top: start + (index + 0.5) / panels.length * runway, behavior: 'smooth' });
  }

  return (
    <>
      <ul className="editorial-container expertise-trust" aria-label="Experience at a glance">
        {trust.map(({ title, detail, icon: Icon }) => (
          <li key={title}><Icon size={22} aria-hidden /><div><strong>{title}</strong><p>{detail}</p></div></li>
        ))}
      </ul>
      <section className="expertise-section" id="expertise" tabIndex={-1} aria-labelledby="expertise-heading">
        <div className="editorial-container expertise-track" ref={track} data-deck={deck}>
          <div className="expertise-dock" ref={dock}>
            <header className="expertise-intro">
              <p className="editorial-label">Expertise</p>
              <h2 id="expertise-heading">Where strategy meets <em>execution.</em></h2>
              <p>Search, social, and paid campaigns built around what your business needs next.</p>
              {deck && (
                <ol className="expertise-index" aria-label="Jump to an expertise card">
                  {panels.map(({ label, slug }, index) => (
                    <li key={slug}>
                      <button type="button" data-service={slug} aria-current={index === active ? 'step' : undefined} onClick={() => jump(index)}>
                        <span aria-hidden>0{index + 1}</span>{label}<ArrowRight aria-hidden size={16} />
                      </button>
                    </li>
                  ))}
                </ol>
              )}
            </header>
            <div className="expertise-deck" ref={cards}>
              {panels.map(({ slug, category, title, description, topics, cta }, index) => (
                <article
                  key={slug}
                  className="expertise-card"
                  data-service={slug}
                  data-state={active === index ? 'current' : 'inactive'}
                  inert={deck && index !== active}
                >
                  <div className="expertise-card-copy">
                    <p className="editorial-label"><span>0{index + 1}</span> {category}</p>
                    <h3>{title}</h3>
                    <p>{description}</p>
                    {topics.length > 0 && <ul>{topics.map((topic) => <li key={topic}>{topic}</li>)}</ul>}
                    <div className="expertise-actions">
                      {slug === 'project' && contactWhatsApp && <a href={contactWhatsApp} className="editorial-text-link">Chat on WhatsApp <MessageCircle aria-hidden size={17} /></a>}
                      <Link className="editorial-button" to={slug === 'project' ? '/contact' : `/services/${slug}`}>{cta} <ArrowUpRight size={17} aria-hidden /></Link>
                    </div>
                  </div>
                  <div className="expertise-visual" aria-hidden="true">
                    <i /><i /><i />
                    <div className="expertise-object">
                      {slug === 'seo' ? <Search /> : slug === 'social-media-marketing' ? <PanelsTopLeft /> : slug === 'performance-marketing' ? <SlidersHorizontal /> : <ArrowUpRight />}
                      <span /><span /><span />
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
