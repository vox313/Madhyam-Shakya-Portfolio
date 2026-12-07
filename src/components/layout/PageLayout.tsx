import { useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { usePortfolioTextReveal } from '@/hooks/usePortfolioTextReveal';
import { Footer } from './Footer';
import { Navbar } from './Navbar';
import { ScrollToTop } from './ScrollToTop';

export function PageLayout() {
  const content = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  usePortfolioTextReveal(content, pathname);

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <ScrollToTop />
      <Navbar />
      <main ref={content} className="flex-1" id="main-content" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
