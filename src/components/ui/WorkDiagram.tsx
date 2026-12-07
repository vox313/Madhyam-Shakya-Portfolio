import { ArrowRight, Compass, FileText, Mail } from 'lucide-react';

const icons = [Compass, FileText, Mail] as const;

export function WorkDiagram({ steps }: { steps: readonly string[] }) {
  return (
    <figure className="portfolio-diagram">
      <figcaption>Illustrative workflow</figcaption>
      <ol>
        {steps.map((step, index) => {
          const Icon = icons[index % icons.length];
          return (
            <li key={step}>
              <Icon size={20} aria-hidden="true" />
              <span>{step}</span>
              {index < steps.length - 1 && <ArrowRight size={16} aria-hidden="true" />}
            </li>
          );
        })}
      </ol>
    </figure>
  );
}
