import { ArrowUpRight } from 'lucide-react';
import { type ReactNode, useId } from 'react';
import { Link } from 'react-router-dom';

interface CtaAction {
  label: string;
  to: string;
}

interface PageCtaProps {
  id?: string;
  variant?: 'dark' | 'light';
  eyebrow?: string;
  title: ReactNode;
  description: string;
  primary: CtaAction;
  secondary?: CtaAction;
}

function isExternalHref(to: string) {
  return /^(https?:\/\/|mailto:|tel:)/i.test(to);
}

export function PageCta({
  id,
  variant = 'light',
  eyebrow,
  title,
  description,
  primary,
  secondary,
}: PageCtaProps) {
  const headingId = useId();
  const primaryExternal = isExternalHref(primary.to);
  const secondaryExternal = secondary ? isExternalHref(secondary.to) : false;

  return (
    <section
      id={id}
      tabIndex={id ? -1 : undefined}
      className={`page-cta page-cta--${variant}`}
      aria-labelledby={headingId}
    >
      <div className="page-cta-orbits" aria-hidden="true">
        <i /><i /><i />
      </div>
      <div className="page-cta-inner">
        {eyebrow && <p className="editorial-label page-cta-eyebrow">{eyebrow}</p>}
        <h2 id={headingId}>{title}</h2>
        <p className="page-cta-copy">{description}</p>
        <div className="page-cta-actions">
          {primaryExternal ? (
            <a className="cta-btn-primary" href={primary.to} target="_blank" rel="noopener noreferrer">
              <span>{primary.label}</span>
              <span className="cta-btn-icon" aria-hidden="true"><ArrowUpRight size={17} /></span>
            </a>
          ) : (
            <Link className="cta-btn-primary" to={primary.to}>
              <span>{primary.label}</span>
              <span className="cta-btn-icon" aria-hidden="true"><ArrowUpRight size={17} /></span>
            </Link>
          )}
          {secondary && (
            secondaryExternal ? (
              <a className="cta-btn-secondary" href={secondary.to} target="_blank" rel="noopener noreferrer">
                <span>{secondary.label}</span>
                <ArrowUpRight size={16} aria-hidden />
              </a>
            ) : (
              <Link className="cta-btn-secondary" to={secondary.to}>
                <span>{secondary.label}</span>
                <ArrowUpRight size={16} aria-hidden />
              </Link>
            )
          )}
        </div>
      </div>
    </section>
  );
}
