const DISALLOWED_HOSTS = new Set([
  'localhost',
  '127.0.0.1',
  '0.0.0.0',
  '::1',
]);

const PREVIEW_HOST_PATTERNS = [
  /\.local$/i,
  /\.test$/i,
  /\.localhost$/i,
  /\.ngrok(?:-free)?\.app$/i,
  /\.trycloudflare\.com$/i,
];

/**
 * Validates that a candidate origin is a genuine public HTTPS production domain
 * (rejecting localhost, loopback IPs, HTTP-only hosts, and temporary tunnels).
 */
export function normalizeProductionOrigin(siteUrl?: string | null): string | undefined {
  const trimmed = siteUrl?.trim();
  if (!trimmed) return undefined;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return undefined;
  }

  if (parsed.protocol !== 'https:') return undefined;
  const host = parsed.hostname.toLowerCase();
  if (DISALLOWED_HOSTS.has(host)) return undefined;
  if (PREVIEW_HOST_PATTERNS.some((pattern) => pattern.test(host))) return undefined;

  return parsed.origin;
}

/**
 * Normalizes a route path according to the project's no-trailing-slash policy
 * (except for the root path '/'), removing fragments and tracking parameters.
 */
export function normalizeRoutePath(pathname: string): string {
  const clean = pathname.split('#')[0].split('?')[0].trim();
  if (!clean || clean === '/') return '/';
  const withLeadingSlash = clean.startsWith('/') ? clean : `/${clean}`;
  const withoutTrailingSlash = withLeadingSlash.replace(/\/+$/, '');
  return withoutTrailingSlash || '/';
}

/**
 * Resolves an absolute production canonical URL.
 * Priority:
 *   1. Valid explicit canonical override (absolute HTTPS production URL or relative path).
 *   2. Production origin + normalized route path.
 * Returns undefined if no approved production domain is configured (never emits fake canonicals).
 */
export function generateCanonicalUrl(
  routePath: string,
  siteUrl?: string | null,
  explicitOverride?: string | null,
): string | undefined {
  const origin = normalizeProductionOrigin(siteUrl);
  const override = explicitOverride?.trim();

  if (override) {
    if (/^https?:\/\//i.test(override)) {
      const overrideOrigin = normalizeProductionOrigin(override);
      if (!overrideOrigin) return undefined;
      try {
        const url = new URL(override);
        const normalizedPath = normalizeRoutePath(url.pathname);
        return normalizedPath === '/' ? `${overrideOrigin}/` : `${overrideOrigin}${normalizedPath}`;
      } catch {
        return undefined;
      }
    }
    if (origin) {
      const normalizedOverridePath = normalizeRoutePath(override);
      return normalizedOverridePath === '/' ? `${origin}/` : `${origin}${normalizedOverridePath}`;
    }
    return undefined;
  }

  if (!origin) return undefined;
  const normalizedPath = normalizeRoutePath(routePath);
  return normalizedPath === '/' ? `${origin}/` : `${origin}${normalizedPath}`;
}

/**
 * Resolves an asset path or external URL to an absolute HTTPS URL when a production origin is available.
 */
export function resolveAbsoluteAssetUrl(
  assetUrl: string | null | undefined,
  siteUrl?: string | null,
  fallbackPath = '/social-preview.jpg',
): string {
  const candidate = assetUrl?.trim() || fallbackPath;
  if (/^https?:\/\//i.test(candidate)) return candidate;
  const normalized = candidate.startsWith('/') ? candidate : `/${candidate}`;
  const origin = normalizeProductionOrigin(siteUrl);
  return origin ? `${origin}${normalized}` : normalized;
}
