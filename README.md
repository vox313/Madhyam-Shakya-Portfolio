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

Set any production overrides in `.env.production` or your hosting dashboard before building. The build uses `VITE_SITE_URL` first, then Vercel's production domain, then `https://madhyam-shakya.vercel.app`.

```env
VITE_SITE_URL=https://your-domain.com
VITE_WHATSAPP_URL=
```

The Contact and Free Audit forms post to the Vercel function at `/api/contact`. It sends directly from and to `madhyam.growth@gmail.com` through Gmail SMTP and uses the visitor's email as Reply-To.

Add Google's app password as `GMAIL_APP_PASSWORD` in the Vercel project's **Production** environment, then deploy and submit a test enquiry. Use `vercel dev` to run the form and API together locally. The plain Vite dev and preview servers serve the frontend only. [Google app password setup](https://support.google.com/accounts/answer/185833) · [Vercel environment variables](https://vercel.com/docs/environment-variables)

For production, `npm run build` outputs:
- Pre-rendered HTML for all **20 routes** + custom `404.html`
- Unique `<title>`, `<meta name="description">`, `og:*`, and `twitter:*` tags per route
- Absolute `<link rel="canonical">` tags (with `/cv` canonicalized to `/about` and `noindex, follow` to prevent duplicate content)
- JSON-LD structured data (`Person`, `WebSite`, `FAQPage`, `ProfessionalService`, `Service`, `CreativeWork`, `ProfilePage`, `ContactPage`, `Blog`, `BlogPosting`, and `BreadcrumbList`)
- `dist/sitemap.xml` with the 19 canonical content URLs and `dist/robots.txt` pointing to it
- The Google Search Console meta tag in the homepage HTML and the original verification file at `/google48f063d80ab0b4cf.html`
