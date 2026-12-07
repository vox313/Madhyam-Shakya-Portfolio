import { Compass, Images, Layers3, Mail, Megaphone, Orbit, Pause, Play, Search } from 'lucide-react';
import { type CSSProperties, useEffect, useRef, useState } from 'react';
import portrait from '@/assets/images/madhyam-projection-560.webp';
import portraitLarge from '@/assets/images/madhyam-projection-960.webp';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const examples = [
  { id: 'seo', name: 'SEO', icon: Search, title: 'Search visibility', detail: 'Match customer searches to the right pages.' },
  { id: 'social', name: 'Social', icon: Orbit, title: 'Social media', detail: 'Adapt the story to each social format.' },
  { id: 'ads', name: 'Ads', icon: Megaphone, title: 'Paid advertising', detail: 'Test the offer, audience, and creative.' },
  { id: 'email', name: 'Email', icon: Mail, title: 'Email marketing', detail: 'Build a sequence around the next useful action.' },
  { id: 'graphics', name: 'Graphics', icon: Images, title: 'Campaign graphics', detail: 'Give campaigns a consistent visual identity.' },
] as const;

const orbitPositions = ['active', 'ahead', 'away', 'returning', 'behind'] as const;
const DISPLAY_TIME = 1200;

export function CapabilityOrbit() {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [play, setPlay] = useState(true);
  const [inView, setInView] = useState(false);
  const [documentVisible, setDocumentVisible] = useState(true);
  const stage = useRef<HTMLDivElement>(null);
  const playing = play && inView && documentVisible && !reduced;
  const example = examples[index];

  useEffect(() => {
    const target = stage.current;
    if (!target) return;
    const visibility = () => setDocumentVisible(!document.hidden);
    visibility();
    document.addEventListener('visibilitychange', visibility);
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.2 });
    observer.observe(target);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', visibility);
    };
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % examples.length), DISPLAY_TIME);
    return () => window.clearInterval(timer);
  }, [playing]);

  function select(option: number) {
    setPlay(false);
    setIndex(option);
  }

  return (
    <section
      className="hero-orbit"
      aria-label="Explore marketing capabilities"
      data-channel={example.id}
      data-playing={playing}
      style={{ '--hero-rotation-time': `${DISPLAY_TIME}ms` } as CSSProperties}
    >
      <div ref={stage} className="hero-scene" data-motion={inView && documentVisible && !reduced}>
        <div className="hero-atmosphere" aria-hidden="true">
          <i /><i /><i />
        </div>
        <div className="hero-orbit-tracks" aria-hidden="true">
          <span className="hero-orbit-track"><i /></span>
          <span className="hero-orbit-track"><i /></span>
          <span className="hero-orbit-track"><i /></span>
        </div>
        <div className="hero-portrait">
          <img
            src={portrait}
            srcSet={`${portrait} 560w, ${portraitLarge} 960w`}
            sizes="(max-width: 690px) 72vw, (max-width: 950px) 40vw, 455px"
            width={560}
            height={700}
            alt="Portrait of Madhyam Shakya, Digital Marketing Strategist, reviewing marketing insights on his phone"
            fetchPriority="high"
          />
        </div>
        <div className="hero-signal" aria-hidden="true"><span className="hero-signal-wash" /></div>
        <div className="hero-projections" aria-hidden="true">
          {examples.map(({ id, title, icon: Icon }, option) => (
            <div key={id} className="hero-projection" data-art={id} data-slot={orbitPositions[(option - index + examples.length) % examples.length]}>
              <div className="hero-projection-title"><Icon size={14} />{title}</div>
              <div className="hero-projection-art"><i /><i /><i /><i /><i /></div>
            </div>
          ))}
        </div>
        <div className="hero-notes">
          <div className="hero-note">
            <Compass aria-hidden size={19} />
            <p><strong>Lalitpur, Nepal</strong>Free marketing audits</p>
          </div>
          <div className="hero-note">
            <Layers3 aria-hidden size={19} />
            <p><strong>Computing and marketing</strong>Technical foundations, content, and campaigns</p>
          </div>
        </div>
      </div>

      <div className="hero-orbit-footer">
        <div className="hero-orbit-caption" aria-live={playing ? 'off' : 'polite'}>
          <strong>{example.title}:</strong>
          <span>{example.detail}</span>
        </div>
        <div className="hero-orbit-controls" role="group" aria-label="Choose a capability">
          {examples.map(({ id, name }, option) => (
            <button key={id} type="button" aria-pressed={index === option} onClick={() => select(option)}>
              {name}
              {index === option && <span className="hero-orbit-progress" aria-hidden="true" />}
            </button>
          ))}
          {!reduced && (
            <button
              className="hero-orbit-playback"
              type="button"
              aria-label={play ? 'Pause capability rotation' : 'Play capability rotation'}
              onClick={() => setPlay((value) => !value)}
            >
              {play ? <Pause size={17} aria-hidden /> : <Play size={17} aria-hidden />}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
