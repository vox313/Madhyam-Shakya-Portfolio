import { type RefObject, useEffect } from 'react';

const textToReveal = [
  // Homepage sections
  '.editorial-home .portfolio-section-intro > :is(h2, p)',
  '.expertise-intro > :is(h2, p)',
  '.selected-feature-copy > :is(h3, p)',
  '.selected-case-name > :is(h3, p)',
  '.summit-intro > :is(h2, p)',
  '.homepage-article a > :is(h3, p)',
  '.homepage-faq-list details',
  // Unified interior pages (Work, Services, About, Contact, Blogs, Detail pages)
  '.interior-section-head > :is(h2, p)',
  '.work-category-head > h2',
  '.work-featured-body > :is(h3, p)',
  '.work-card-body > :is(h3, p)',
  '.growth-arch-node > :is(h3, p)',
  '.service-pillar-card > :is(h2, p)',
  '.engagement-card > :is(h3, p)',
  '.horizon-card > :is(h3, p)',
  '.services-faq .portfolio-section-intro > :is(h2, p)',
  '.about-bio-col > :is(h2, p)',
  '.about-panel > h3',
  '.route-timeline-item > :is(.route-timeline-head, p)',
  '.principle-card > :is(h3, p)',
  '.case-detail-block > :is(h2, p, ul)',
  '.contact-form-header > :is(h2, p)',
  '.contact-info-card > :is(h2, .contact-channel-list, .contact-next-steps)',
  '.blog-featured-section > h2',
  '.blog-feature > div > :is(h3, p)',
  '.blog-index-list > h2',
  '.blog-prose section > :is(h2, p)',
  '.portfolio-prose > :is(h2, p)',
  '.page-cta-inner > :is(h2, p)',
].join(', ');

export function usePortfolioTextReveal(root: RefObject<HTMLElement | null>, pathname: string) {
  useEffect(() => {
    const content = root.current;
    if (!content || !('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const candidates = Array.from(content.querySelectorAll<HTMLElement>(textToReveal));
    const thresholdY = window.innerHeight * 0.96;

    // Batch all DOM layout reads BEFORE any writes to avoid forced synchronous reflows
    const belowFold: HTMLElement[] = [];
    for (const element of candidates) {
      if (element.getBoundingClientRect().top >= thresholdY) {
        belowFold.push(element);
      }
    }

    if (belowFold.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          target.setAttribute('data-text-reveal', 'visible');
          observer.unobserve(target);
        }
      },
      { rootMargin: '0px 0px -3% 0px', threshold: 0.01 },
    );

    for (const element of belowFold) {
      element.dataset.textReveal = 'pending';
      observer.observe(element);
    }

    return () => {
      observer.disconnect();
      for (const element of belowFold) element.removeAttribute('data-text-reveal');
    };
  }, [pathname, root]);
}
