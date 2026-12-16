# Production SEO Launch Checklist

Complete every item below when connecting your approved production domain and hosting provider (Vercel or Netlify).

## 1. Domain & Environment Configuration
- [ ] Confirm primary canonical hostname (`https://yourdomain.com` vs `https://www.yourdomain.com`) and configure a 301 redirect from the non-preferred hostname to the primary HTTPS hostname in DNS/hosting.
- [ ] Set `VITE_SITE_URL=https://yourdomain.com` in production environment variables.
- [ ] Set `VITE_INDEXING_ENABLED=true` for production and `VITE_INDEXING_ENABLED=false` for preview/staging branches.
- [ ] Activate FormSubmit delivery and confirm receipt from Contact and Free Audit. Set `VITE_CONTACT_FORM_URL` if using a custom endpoint.

## 2. Verify Live Build Artifacts
- [ ] Run `npm run build` and `npm run validate:seo` with `VITE_SITE_URL` set.
- [ ] Confirm `https://yourdomain.com/sitemap.xml` returns HTTP `200`, `Content-Type: application/xml`, and lists the 16 canonical HTTPS URLs. Check that the CV alias, category filters, and 404 are excluded.
- [ ] Confirm `https://yourdomain.com/robots.txt` returns HTTP `200`, allows `/`, disallows `/admin/` and `/api/`, and references `Sitemap: https://yourdomain.com/sitemap.xml`.
- [ ] Verify view-source (before JS execution) on `/`, `/work`, `/services`, `/about`, `/blogs`, `/contact`, and detail pages shows `<link rel="canonical">`, full Open Graph tags, and valid JSON-LD.

## 3. HTTP Status & Redirect Checks
- [ ] Verify `/` and all public routes return HTTP `200`.
- [ ] Verify `/cv` returns HTTP `301` or `308` redirecting cleanly to `/about`.
- [ ] Verify `/this-page-does-not-exist` and `/work/invalid-slug` return HTTP `404` (or `noindex, follow` fallback if dynamic host rewrite applies) and do NOT canonicalize to `/`.

## 4. Search Console, Bing & Optional Analytics
- [ ] Verify domain ownership in **Google Search Console** (DNS TXT record preferred, or set `VITE_GSC_VERIFICATION`).
- [ ] Submit `https://yourdomain.com/sitemap.xml` in Google Search Console and inspect key URLs with **URL Inspection**.
- [ ] Verify ownership in **Bing Webmaster Tools** (or import from Search Console / set `VITE_BING_VERIFICATION`).
- [ ] Before enabling `VITE_GA4_ID` or `VITE_GTM_ID`, publish a privacy notice / consent flow as applicable and verify no PII (emails, phone numbers, form contents) is sent to analytics.

## 5. Live Rich Results, Social Previews & Content Verification
- [ ] Test `/`, `/about`, `/work/the-film-nepal`, `/services/seo`, and `/blogs/website-migration-checklist` in **Schema Markup Validator** (`validator.schema.org`) and **Google Rich Results Test**.
- [ ] Test homepage and article URLs in **LinkedIn Post Inspector** and **Facebook Sharing Debugger**. Confirm the branded homepage image and each article’s own cover render properly.
- [ ] Confirm authentic employment dates, case study details, and publication dates for blog posts before adding `datePublished`/`dateModified` in Stage 2 CMS.
- [ ] Run mobile and desktop **Lighthouse** audits on the live HTTPS deployment and monitor Core Web Vitals (LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1) in Search Console once field data accumulates.
