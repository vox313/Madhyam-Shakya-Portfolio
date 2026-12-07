import { serializeJsonLd } from '@/lib/seo/generateStructuredData';

/**
 * Reusable declarative JSON-LD renderer for SSR or component-level structured data.
 * Uses safe character escaping to prevent script-tag injection.
 */
export function JsonLd({ id, data }: { id?: string; data: Record<string, unknown> }) {
  return (
    <script
      id={id}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
