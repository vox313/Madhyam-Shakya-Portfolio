import { ArrowLeft } from 'lucide-react';
import { type ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface PageHeroProps {
  label: string;
  title: ReactNode;
  description: string;
  backLink?: { label: string; to: string };
  children?: ReactNode;
}

export function PageHero({ label, title, description, backLink, children }: PageHeroProps) {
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
      {children}
    </header>
  );
}
