# Madhyam Shakya Portfolio

Built with **React 19**, **TypeScript**, **Vite 6**, and **Tailwind CSS 4**. Every public route is pre-rendered to static HTML at build time with full SEO metadata, Open Graph tags, JSON-LD structured data, and seamless client hydration.

## Scripts

```powershell
npm run dev      # Local development server
npm run build    # TypeScript check + Vite production build + SSR HTML prerender
npm run preview  # Preview the production dist/ bundle locally
npm run lint     # ESLint check across the codebase
```

## Project Structure

```text
├── public/                 # Static assets, fonts, favicon, social preview, robots.txt
├── scripts/
│   └── prerender.mjs       # Static HTML prerenderer + XML sitemap & robots generator
└── src/
    ├── assets/
    │   ├── blog/           # Editorial blog cover images
    │   ├── images/         # Portraits, alpine ascent clouds, footer valley
    │   └── logos/          # Transparent company logos
    ├── components/
    │   ├── home/           # Homepage sections (Hero, Expertise, Ascent, Marquee)
    │   ├── layout/         # Navbar, Footer, PageLayout, RouteMetadata, ScrollToTop
    │   └── ui/             # Reusable UI primitives (PageHero, PageCta, BrandLogo, etc.)
    ├── data/               # Single source of truth for portfolio, services, blogs, SEO, site config
    ├── hooks/              # Custom React hooks
    ├── pages/              # Route pages (Home, Work, Services, About, Blogs, Contact, NotFound)
    └── styles/             # Modular design-system stylesheets
```

## SEO & Production Deployment Checklist

Set your production environment variables in `.env.production` (or your hosting provider dashboard — Vercel / Netlify) before building:

```env
VITE_SITE_URL=https://your-domain.com
VITE_CONTACT_FORM_URL=https://formspree.io/f/your-id
VITE_WHATSAPP_URL=
```

When `VITE_SITE_URL` is configured, `npm run build` automatically outputs:
- Pre-rendered HTML for all **20 routes** + custom `404.html`
- Unique `<title>`, `<meta name="description">`, `og:*`, and `twitter:*` tags per route
- Absolute `<link rel="canonical">` tags (with `/cv` canonicalized to `/about` and `noindex, follow` to prevent duplicate content)
- JSON-LD structured data (`Person`, `WebSite`, `FAQPage`, `ProfessionalService`, `Service`, `CreativeWork`, `ProfilePage`, `ContactPage`, `Blog`, `BlogPosting`, and `BreadcrumbList`)
- `dist/sitemap.xml` (with `<lastmod>`, `<changefreq>`, and `<priority>`) and updated `dist/robots.txt` pointing to the sitemap
