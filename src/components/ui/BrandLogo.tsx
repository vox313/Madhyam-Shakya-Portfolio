import { useState } from 'react';
import { BRAND_LOGOS } from '@/data/clients';

export function BrandLogo({
  brand,
  initials,
  alt,
  monogramOnly = false,
}: {
  brand: string;
  initials: string;
  alt?: string;
  monogramOnly?: boolean;
}) {
  const source = monogramOnly ? undefined : BRAND_LOGOS[brand];
  const [failedSource, setFailedSource] = useState<string>();
  const showImage = Boolean(source && source !== failedSource);
  const resolvedAlt = alt || `${brand} logo`;

  return (
    <span className="brand-logo-slot" data-brand-logo={brand} data-placeholder={!showImage}>
      {showImage ? (
        <img src={source} alt={resolvedAlt} loading="lazy" decoding="async" onError={() => setFailedSource(source)} />
      ) : (
        initials
      )}
    </span>
  );
}
