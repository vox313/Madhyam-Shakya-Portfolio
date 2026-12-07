import { ArrowUpRight, Menu, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { NAV_ITEMS, SITE_CONFIG } from '@/data/site';
import { BrandMark } from '@/components/ui/BrandMark';

export function Navbar() {
  const { pathname, hash } = useLocation();
  const [openAt, setOpenAt] = useState<string | null>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const location = pathname + hash;
  const menuOpen = openAt === location;

  return (
    <header
      className="editorial-header"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && menuOpen) {
          setOpenAt(null);
          toggle.current?.focus();
        }
      }}
    >
      <a className="editorial-skip" href="#main-content">Skip to content</a>
      <div className="editorial-container editorial-header-inner">
        <Link className="editorial-wordmark" to="/" onClick={() => setOpenAt(null)}>
          <BrandMark />{SITE_CONFIG.fullName}
        </Link>
        <button
          ref={toggle}
          className="editorial-menu-button"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="site-navigation"
          onClick={() => setOpenAt(menuOpen ? null : location)}
        >
          {menuOpen ? <X aria-hidden size={19} /> : <Menu aria-hidden size={19} />}
          {menuOpen ? 'Close' : 'Menu'}
        </button>
        <nav
          id="site-navigation"
          className="editorial-nav"
          aria-label="Primary"
          data-open={menuOpen}
        >
          <div className="editorial-nav-links">
            {NAV_ITEMS.map(({ label, to }) => (
              to.includes('#') ? (
                <Link key={to} to={to} onClick={() => setOpenAt(null)} aria-current={to === location ? 'location' : undefined}>
                  {label}
                </Link>
              ) : (
                <NavLink key={to} to={to} onClick={() => setOpenAt(null)}>{label}</NavLink>
              )
            ))}
          </div>
          <NavLink className="editorial-contact-nav" to="/contact" onClick={() => setOpenAt(null)}>
            Contact <ArrowUpRight aria-hidden size={16} />
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
