import { ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Link } from 'react-router-dom';
import { stages } from '@/data/portfolio';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import cloudBank from '@/assets/images/ascent-clouds.webp';

const checkpoints = [[300, 540], [338, 480], [404, 405], [460, 331], [486, 244], [500, 150]] as const;
const route = 'M300 540 C328 528 346 510 338 480 S375 440 404 405 S445 347 460 331 S477 279 486 244 S501 175 500 150';
const sceneQuery = '(min-height: 540px) and (prefers-reduced-motion: no-preference)';
const deliverables = [
  'A shortlist of opportunities and blockers.',
  'A strategy with clear priorities and measures.',
  'A website and measurement setup ready for launch.',
  'Campaigns that share a message and an audience.',
  'A clear decision about what to change next.',
  'A plan to invest in what’s earning its place.',
] as const;

function measureRoute(path: SVGPathElement) {
  const length = path.getTotalLength();
  const samples = Array.from({ length: 201 }, (_, index) => path.getPointAtLength(index * length / 200));
  const offsets = checkpoints.map(([x, y]) => {
    let nearest = 0;
    let distance = Infinity;
    samples.forEach((point, index) => {
      const next = (point.x - x) ** 2 + (point.y - y) ** 2;
      if (next < distance) { nearest = index; distance = next; }
    });
    return nearest / 200;
  });
  return { length, offsets };
}

export function StrategicAscent() {
  const section = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const routeProgress = useRef<SVGPathElement>(null);
  const marker = useRef<SVGGElement>(null);
  const clouds = useRef<HTMLDivElement>(null);
  const jump = useRef<((stage: number) => void) | null>(null);
  const routeMetrics = useRef<ReturnType<typeof measureRoute> | null>(null);
  const [active, setActive] = useState(0);
  const [enhanced, setEnhanced] = useState(false);
  const [inView, setInView] = useState(false);
  const [cloudsPaused, setCloudsPaused] = useState(false);
  const reduced = useReducedMotion();
  const gradientId = useId();

  useEffect(() => {
    const target = scene.current;
    if (!target || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.12 });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const trail = path.current;
    const line = routeProgress.current;
    const climber = marker.current;
    if (enhanced || !trail || !line || !climber) return;
    const { offsets } = routeMetrics.current ??= measureRoute(trail);
    line.style.strokeDashoffset = String(1 - offsets[active]);
    const [x, y] = checkpoints[active];
    climber.setAttribute('transform', `translate(${x} ${y})`);
  }, [active, enhanced]);

  useEffect(() => {
    const target = section.current;
    const terrain = scene.current;
    const trail = path.current;
    const line = routeProgress.current;
    const climber = marker.current;
    const mist = clouds.current;
    if (!target || !terrain || !trail || !line || !climber || !mist || !('IntersectionObserver' in window)) return;

    const preference = window.matchMedia(sceneQuery);
    let stopped = false;
    let loading = false;
    let revert: (() => void) | undefined;
    const observer = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting || !preference.matches || loading) return;
      loading = true;
      observer.disconnect();

      try {
        const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]);
        if (stopped) return;
        gsap.registerPlugin(ScrollTrigger);
        const media = gsap.matchMedia();
        media.add(sceneQuery, () => {
          const { length, offsets } = routeMetrics.current ??= measureRoute(trail);

          const progress = { value: 0 };
          let last = -1;
          const draw = () => {
            const step = Math.min(checkpoints.length - 2, Math.floor(progress.value));
            const fraction = offsets[step] + (offsets[step + 1] - offsets[step]) * (progress.value - step);
            const point = trail.getPointAtLength(length * fraction);
            climber.setAttribute('transform', `translate(${point.x} ${point.y})`);
            line.style.strokeDashoffset = String(1 - fraction);
            const selected = Math.min(stages.length - 1, Math.round(progress.value));
            if (selected !== last) { last = selected; setActive(selected); }
          };

          // The sticky scene changes the section height. Commit it before measuring the scroll range.
          flushSync(() => setEnhanced(true));
          const tween = gsap.to(progress, {
            value: stages.length - 1,
            ease: 'none',
            scrollTrigger: {
              trigger: target,
              start: () => `top ${window.innerWidth <= 767 ? 65 : 76}px`,
              end: () => `+=${Math.max(1, target.offsetHeight - terrain.offsetHeight)}`,
              scrub: 0.4,
              invalidateOnRefresh: true,
            },
            onUpdate: draw,
          });
          gsap.to(mist, {
            xPercent: 6,
            yPercent: -4,
            ease: 'none',
            scrollTrigger: { trigger: target, start: 'top bottom', end: 'bottom top', scrub: 1 },
          });
          jump.current = (index) => {
            const trigger = tween.scrollTrigger;
            if (trigger) window.scrollTo({
              top: trigger.start + (trigger.end - trigger.start) * index / (stages.length - 1),
              behavior: 'smooth',
            });
          };
          const refresh = window.requestAnimationFrame(() => { ScrollTrigger.refresh(); draw(); });
          return () => {
            window.cancelAnimationFrame(refresh);
            jump.current = null;
            line.style.removeProperty('stroke-dashoffset');
            climber.removeAttribute('transform');
            if (!stopped) setEnhanced(false);
          };
        });
        revert = () => media.revert();
      } catch {
        // The complete route and the manual stage selector are the baseline.
      }
    }, { rootMargin: '350px 0px' });

    function observe() {
      if (preference.matches && !loading && target) observer.observe(target);
      else observer.disconnect();
    }
    observe();
    preference.addEventListener('change', observe);
    return () => {
      stopped = true;
      preference.removeEventListener('change', observe);
      observer.disconnect();
      revert?.();
    };
  }, []);

  function select(index: number) {
    setActive(index);
    jump.current?.(index);
  }

  return (
    <section className="summit" id="everest" tabIndex={-1} data-enhanced={enhanced} aria-labelledby="ascent-heading" ref={section}>
      <div className="summit-scene" ref={scene} data-cloud-motion={inView && !cloudsPaused && !reduced}>
        <div className="summit-mist" ref={clouds} aria-hidden="true">
          {[0, 1, 2, 3].map((cloud) => <img key={cloud} src={cloudBank} alt="Atmospheric mountain cloud layers" loading="lazy" decoding="async" />)}
        </div>
        <div className="summit-mist summit-mist-front" aria-hidden="true">
          {[0, 1].map((cloud) => <img key={cloud} src={cloudBank} alt="Foreground mountain mist clouds" loading="lazy" decoding="async" />)}
        </div>
        <div className="editorial-container summit-layout">
          <header className="summit-intro">
            <p className="editorial-label">How I work</p>
            <h2 id="ascent-heading">The Strategic <em>Ascent.</em></h2>
            <p>From finding what’s stuck to deciding what’s worth scaling.</p>
          </header>
          <div className="summit-map">
            <svg className="summit-mountain" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
              <defs>
                <linearGradient id={`${gradientId}-snow`} x1="0" y1="0" x2="0" y2="1">
                  <stop stopColor="#f2f6ec" /><stop offset=".41" stopColor="#a6c9db" /><stop offset="1" stopColor="#284a6b" />
                </linearGradient>
                <linearGradient id={`${gradientId}-shade`} x1="0" y1="0" x2="0" y2="1">
                  <stop stopColor="#86adc8" /><stop offset="1" stopColor="#122d48" />
                </linearGradient>
              </defs>
              <path d="M0 600V438l58-34 44 9 76-97 33 19 50-52 55 65 50 3 114 109v140Z" fill="#375a76" opacity=".52" />
              <path d="M554 600V449l102-106 42 40 66-37 88-129 48 52 36 1 64 63v267Z" fill="#426b86" opacity=".56" />
              <path d="M0 600V458l91-52 59-106 76 83 59 33 104 99L420 600Z" fill="#1a3654" opacity=".91" />
              <path d="M570 600 715 374 860 255l56 100 84 51v194Z" fill="#203f5d" opacity=".93" />
              <path d="M120 600 470 170l30-52 40 62 340 420Z" fill={`url(#${gradientId}-snow)`} />
              <path d="m500 118 40 62 340 420H610L545 382 500 360Z" fill={`url(#${gradientId}-shade)`} />
              <path d="m500 140-14 190 14 30 14-30Z" fill="#b4d2ec" opacity=".78" />
              <path d="m470 170-18 130 48 20V200Z" fill="#f9fcff" opacity=".57" />
              <path d="m540 180 35 150-35 30Z" fill="#3a5e8c" opacity=".64" />
              <path d="m252 440 92-58 19-41 72-72-44 104-47 36-28 61-54 34zM516 219l25 79 39 32 75 130-36-21-85-115z" fill="#d6e5e7" opacity=".13" />
              <path d="m303 520 97-46 71-151 29 37 41 166 28 74H445l12-114-62 64-92 34z" fill="#193c58" opacity=".53" />
              <path d="M0 600 154 558 296 576 430 548 602 584 789 538 1000 578v22Z" fill="#10243b" opacity=".89" />
              <path className="summit-track" d={route} ref={path} />
              <path className="summit-progress" d={route} pathLength={1} ref={routeProgress} />
              {checkpoints.map(([x, y], index) => (
                <circle className="summit-point" data-active={index === active} key={x} cx={x} cy={y} r={index === active ? 7 : 5} />
              ))}
              <g ref={marker} className="summit-climber" transform="translate(300 540)">
                <circle r="15" /><path d="M0-7 6 6 0 3-6 6Z" />
              </g>
            </svg>
          </div>
          {!reduced && (
            <button className="summit-cloud-toggle" type="button" aria-label={cloudsPaused ? 'Play cloud motion' : 'Pause cloud motion'} onClick={() => setCloudsPaused((value) => !value)}>
              {cloudsPaused ? <Play size={15} aria-hidden /> : <Pause size={15} aria-hidden />}
            </button>
          )}
          <div className="summit-panel" id="ascent-stage" aria-live={enhanced ? 'off' : 'polite'} aria-atomic="true">
            <div className="summit-panel-header">
              <p className="editorial-label">Stage {String(active + 1).padStart(2, '0')} / {String(stages.length).padStart(2, '0')}</p>
              <div className="summit-arrows" role="group" aria-label="Step through the ascent">
                <button
                  type="button"
                  className="summit-arrow-btn"
                  aria-label="Previous stage"
                  aria-controls="ascent-stage"
                  disabled={active === 0}
                  onClick={() => select(active - 1)}
                >
                  <ArrowLeft size={16} aria-hidden />
                </button>
                <button
                  type="button"
                  className="summit-arrow-btn"
                  aria-label="Next stage"
                  aria-controls="ascent-stage"
                  disabled={active === stages.length - 1}
                  onClick={() => select(active + 1)}
                >
                  <ArrowRight size={16} aria-hidden />
                </button>
              </div>
            </div>
            {stages.map((stage, index) => (
              <div
                className={index === active ? 'summit-panel-copy' : 'sr-only'}
                key={stage.title}
              >
                <h3>{stage.title}</h3>
                <p>{stage.detail}</p>
                <p className="summit-deliverable">{deliverables[index]}</p>
              </div>
            ))}
            {active === stages.length - 1 && (
              <Link className="summit-contact" to="/contact">Discuss your next step <ArrowUpRight size={17} aria-hidden /></Link>
            )}
          </div>
          <div className="summit-controls">
            <div className="summit-stage-list" role="group" aria-label="Choose an ascent stage">
              {stages.map(({ title }, index) => (
                <button type="button" key={title} aria-controls="ascent-stage" aria-pressed={index === active} onClick={() => select(index)}>
                  <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>{title}
                </button>
              ))}
            </div>
            <span className="summit-scroll-note"><ArrowDownRight size={15} aria-hidden /> Scroll to ascend</span>
          </div>
        </div>
      </div>
      <noscript>
        <ol className="editorial-container summit-static-stages">
          {stages.map(({ title, detail }) => <li key={title}><strong>{title}.</strong> {detail}</li>)}
        </ol>
      </noscript>
    </section>
  );
}
