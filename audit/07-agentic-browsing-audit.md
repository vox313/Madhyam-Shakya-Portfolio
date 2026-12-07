# 07 — Agentic Browsing Audit

Evaluated against Chrome Lighthouse `13.7.0` (`agentic-browsing` category, official docs: `developer.chrome.com/docs/lighthouse/agentic-browsing/scoring`) plus **15 live Playwright AI-agent simulation tasks** (`audit/reports/browser-tests/agentic-tasks.json`).

---

## 1. Lighthouse 13.7.0 Agentic Browsing Audit Results

Lighthouse 13.7.0 defines **7 audits** in the `agentic-browsing` category (fractional pass ratio, not 0–100):

| Audit ID | Title | Local Prod Result (True 404 Host) | Dev / SPA 200-Fallback Result (Your Screenshot `2/4`) | Root Cause & Recommendation |
|---|---|---|---|---|
| `agent-accessibility-tree` | Accessibility tree is well-formed | **PASS (1)** | **PASS (1)** | Clean semantic landmarks, roles, and labels. |
| `cumulative-layout-shift` | Cumulative Layout Shift | **PASS (1, CLS 0)** | **PASS (1, CLS 0)** | Zero unexpected layout shifts. |
| `llms-txt` | `llms.txt` follows recommendations | `notApplicable` (404) | **FAIL (0)** — received `200 OK` HTML instead of Markdown | **Add `public/llms.txt`** with valid `# Madhyam Shakya` H1 + structured Markdown links to all key pages → turns into genuine **PASS** (`3/3`) everywhere! |
| `ard-schema` | ARD manifest is valid (`/.well-known/ard.json`) | `notApplicable` (404) | **FAIL (0)** — received `200 OK` HTML instead of JSON | Do **not** add an unnecessary ARD manifest for a personal portfolio; ensure hosting returns true HTTP `404` for `/.well-known/ard.json` (already true on Vercel/Netlify static hosting with `404.html`, fails only on `vite dev` SPA catch-all). |
| `webmcp-form-coverage` | WebMCP form coverage | `notApplicable` | `notApplicable` | Experimental W3C draft; not needed for a single static brief form. |
| `webmcp-registered-tools` | WebMCP tools registered | `notApplicable` | `notApplicable` | No dynamic SaaS workflows requiring `navigator.modelContext`. |
| `webmcp-schema-validity` | WebMCP schemas are valid | `notApplicable` | `notApplicable` | N/A unless WebMCP tools are registered. |

**Exact explanation of your `2/4` screenshot:** Because `vite dev` (or an SPA catch-all returning HTTP `200` HTML) served `index.html` for `/llms.txt` and `/.well-known/ard.json`, Lighthouse evaluated both files as malformed (`score: 0`), yielding `2 passed / 4 applicable`. On true static 404 hosting (`dist/`), it scored `2/2`, and adding a valid `public/llms.txt` upgrades it cleanly to **`3/3`**.

---

## 2. 15 Practical AI-Agent Simulation Tasks (`10/15 Passed`, `5 Failed`)

| # | Simulated Agent Task | Result | Observed Evidence & Root Cause |
|---|---|---|---|
| 1 | Cold load: Understand portfolio owner immediately without waiting for animations | **FAIL** | `<dialog class="site-intro" open>` renders in browser top-layer for ~3.45s, marking entire `<main>` inert and intercepting pointer events (`elementFromPoint` hits `dialog.site-intro`). |
| 2 | Identify owner & 3 core services from homepage | **PASS** | `Madhyam Shakya`, SEO, Social Media, Performance Marketing present in semantic DOM. |
| 3 | Find & navigate to SEO service page from homepage | **PASS** | Card 0 (`href="/services/seo"`) is active and not `inert`. |
| 4 | Find Social Media Marketing service link directly on homepage (`1280×800`) | **FAIL** | `ExpertiseShowcase.tsx:128` sets HTML `inert` on cards 1–3 on desktop until scrolled or index button clicked. |
| 5 | Find Performance Marketing service link directly on homepage (`1280×800`) | **FAIL** | Same `inert` attribute blocks direct link discovery on desktop homepage. |
| 6 | Explore a case study via semantic link | **PASS** | Navigated cleanly to `/work/the-film-nepal`. |
| 7 | Identify previous professional experience | **PASS** | Found all 5 roles on `/about` via Primary nav. |
| 8 | Locate contact page via Primary nav | **PARTIAL / NOTE** | Primary nav `Contact` link navigated cleanly and rendered `form.contact-form`; test script matched `endsWith('/contact')` immediately before React Router settled (`pass: false` in test race; verified working in `qa-report`). |
| 9 | Locate WhatsApp contact option | **FAIL** | `VITE_WHATSAPP_URL` is unset, so zero WhatsApp links exist in the rendered DOM. |
| 10 | Complete enquiry form via accessible labels only (no real submit) | **PASS** | All 6 required fields resolved cleanly via explicit `<label for="...">` bindings. |
| 11 | Navigate Contact → Blogs → Article via semantic controls | **PASS** | Zero JS-only navigation blockers. |
| 12 | Read full article content without scroll traps | **PASS** | Full semantic headings and prose immediately readable. |
| 13 | Return to homepage via header brand link | **PASS** | `header a.editorial-wordmark` returns cleanly to `/`. |
| 14 | Navigate with `prefers-reduced-motion: reduce` | **PASS** | Splash auto-skipped (`dialogOpen=0`), `0` inert elements. |
| 15 | Discover all 6 Strategic Ascent stages without scrolling | **PASS** | All 6 `<h3>` headings (`Audit` → `Scale`) present in prerendered HTML. |

**Bonus Real-World Agentic Finding**: Attempting to hover `.company-marquee-card` in Playwright timed out (`30,000ms: element is not stable`) because the continuous CSS marquee never pauses on hover/focus.

---

## 3. Agent-Oriented Web Standards Evaluation

| Standard | Maturity (2026) | Recommendation for This Portfolio |
|---|---|---|
| **`llms.txt`** (`llmstxt.org`) | Supported natively in Lighthouse 13.7; lightweight static Markdown file | **RECOMMEND IMPLEMENTING (`P1`)**: Create a clean, factual `public/llms.txt` (<40 lines) summarizing Madhyam Shakya's positioning, verified services, case studies, blog guides, and public contact channels. Zero runtime overhead, immediately improves LLM/agent discoverability and turns Lighthouse `llms-txt` green (`3/3`). |
| **Schema.org JSON-LD** | Mature standard | **ALREADY STRONG**: Keep current `@graph` (`Person`, `WebSite`, `WebPage`, `ProfilePage`, `Service`, `CreativeWork`, `BlogPosting`, `FAQPage`). |
| **WebMCP (`navigator.modelContext`)** | Experimental W3C Community Group draft / Chrome origin trial | **DO NOT IMPLEMENT YET**: Unnecessary complexity for a static personal portfolio with one contact form. Revisit in Stage 2 if interactive booking/audit scheduling APIs are added. |
| **ARD (`/.well-known/ard.json`)** | Emerging manifest spec for multi-endpoint API registries | **DO NOT IMPLEMENT**: Not applicable to a personal portfolio; simply ensure true HTTP `404` on unknown `/.well-known/*` paths. |
