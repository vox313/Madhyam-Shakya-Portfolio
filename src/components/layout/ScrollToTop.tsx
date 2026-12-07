import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        let frame = window.requestAnimationFrame(() => {
          frame = window.requestAnimationFrame(() => {
            target.scrollIntoView({ block: 'start', behavior: 'instant' });
            if (target.hasAttribute('tabindex')) target.focus({ preventScroll: true });
          });
        });
        return () => window.cancelAnimationFrame(frame);
      }
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname, hash]);

  return null;
}
