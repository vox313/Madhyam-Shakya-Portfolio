# 15 — Measurable Acceptance Criteria

Use these objective verification gates after implementing Phases 1–3 to confirm full production readiness.

## 1. Performance (Production Build · Lighthouse 13.7+ Median of 3 Runs)
- [ ] **Homepage Mobile Performance**: `≥ 92` (up from `77`)
- [ ] **All Interior Pages Mobile Performance**: `≥ 96`
- [ ] **All Pages Desktop Performance**: `≥ 98`
- [ ] **Mobile LCP**: `≤ 1,800 ms` on `/` and `/about` (target `≤ 2,500 ms` on live 4G)
- [ ] **Mobile FCP**: `≤ 1,200 ms` local prod (`≤ 1,800 ms` live 4G)
- [ ] **Mobile Speed Index**: `≤ 1,500 ms` local prod (`≤ 3,400 ms` live 4G)
- [ ] **Mobile TBT**: `≤ 150 ms` on `/` (down from `1,035 ms`)
- [ ] **CLS**: `≤ 0.05` across all pages (`0.0` target)
- [ ] **Forced Reflow Insight**: `score = 1` (0 forced reflow warnings)

## 2. Accessibility (WCAG 2.2 AA)
- [ ] **Lighthouse Accessibility**: **`100`** on every tested route (Mobile & Desktop)
- [ ] **axe-core Violations (`wcag2a`, `wcag2aa`, `wcag21aa`, `wcag22aa`)**: **`0`** across all 20 routes (down from `14`)
- [ ] **`.editorial-skip`**: Invisible unless keyboard-focused; never peeks on scrolled views
- [ ] **Marquee Motion Control**: Respects `prefers-reduced-motion` and provides pause mechanism (WCAG 2.2.2)

## 3. Agentic Browsing
- [ ] **Lighthouse `agentic-browsing`**: **`3/3` PASS** (`agent-accessibility-tree`, `cumulative-layout-shift`, `llms-txt`), `ard-schema` cleanly `notApplicable` (HTTP 404 on static host)
- [ ] **Simulated AI Agent Tasks (`agentic-tasks.json`)**: **`14/15` or `15/15` PASS** (up from `10/15`; `15/15` once `VITE_WHATSAPP_URL` is configured)
- [ ] **Zero `inert` Traps**: All primary service & case study links discoverable without scrolling

## 4. Functional QA & Responsive
- [ ] `/contact?service=Search%20Engine%20Optimisation%20(SEO)` preselects dropdown cleanly on direct load and prepares brief on submit
- [ ] `0px` horizontal overflow across all 7 viewports (`360px` to `1920px`)
- [ ] `0` console errors, `0` uncaught page errors, `0` duplicate DOM IDs across all 20 valid routes
- [ ] HTTP `200` on valid routes, `301` on `/cv → /about`, genuine `404` on unknown routes

## 5. Technical SEO
- [ ] **Lighthouse SEO**: **`100`** across all routes
- [ ] **`npm run validate:seo`**: **100% pass, 0 failures**
- [ ] Live deployment verified with `VITE_SITE_URL`, valid `sitemap.xml`, `robots.txt`, `llms.txt`, and external Schema Markup Validator + Rich Results Test
