import { ArrowDown, ArrowLeft, ArrowUpRight } from 'lucide-react';
import { type ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface PageHeroProps {
  label: string;
  title: ReactNode;
  description: string;
  backLink?: { label: string; to: string };
  action?: { label: string; to: string };
  children?: ReactNode;
}

export function PageHero({ label, title, description, backLink, action, children }: PageHeroProps) {
  return (
    <header className="unified-page-hero">
      {backLink && (
        <Link className="editorial-text-link unified-page-back" to={backLink.to}>
          <ArrowLeft size={16} aria-hidden /> {backLink.label}
        </Link>
      )}
      <p className="editorial-label unified-page-eyebrow">{label}</p>
      <h1>{title}</h1>
      <span className="unified-page-rule" aria-hidden="true" />
      <p className="unified-page-subtext">{description}</p>
      {action && (action.to.startsWith('#') ? (
        <a className="editorial-button" href={action.to}>
          {action.label} <ArrowDown size={17} aria-hidden />
        </a>
      ) : (
        <Link className="editorial-button" to={action.to}>
          {action.label} <ArrowUpRight size={17} aria-hidden />
        </Link>
      ))}
      {children}
    </header>
  );
}
