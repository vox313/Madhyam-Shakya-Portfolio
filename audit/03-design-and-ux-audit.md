# 03 — Comprehensive UI/UX & Visual Design Audit

## Brand & Positioning Assessment

- **Positioning (`"Strategy before spend."`)**: Immediately differentiates Madhyam Shakya from generic agencies or freelancers. The tone is calm, consultative, and non-hype.
- **Colour Palette**: Warm editorial paper (`#f6f5ef`), deep ink (`#172432`), alpine navy (`#122337`), slate blue (`#254d70` / `#305978`), and terracotta copper (`#a75b30` / `#e69b60`). Cohesive, distinctive, and memorable.
- **Typography**: `Sora` display (tight tracking `-0.055em` to `-0.077em`) paired with `Georgia italic` emphasis on `<h1>`/`<h2>` and `Instrument Sans` body copy creates a strong print-meets-tech editorial signature.

## Visual & Design System Issues Identified (From Live Screenshots)

### 1. Conflicting Token Definitions Across Stylesheets (P2)
- `src/styles/index.css` defines Tailwind `@theme` tokens referencing `'Plus Jakarta Sans'` and `'JetBrains Mono'` (neither font is loaded!) and `#2f6291` / `#e9ecf0` canvas.
- `src/styles/editorial.css` defines `--editorial-paper: #f7f6f2`, `--editorial-blue: #345c85`, `--editorial-serif: 'Instrument Serif'` (not loaded!).
- `src/styles/portfolio.css` redefines `:root` to `--editorial-paper: #f6f5ef`, `--editorial-blue: #254d70`, `--editorial-mono: ui-monospace, monospace`.
- **Recommendation**: Consolidate all design tokens into a single `src/styles/tokens.css` file imported first, removing dead font-family references.

### 2. Blog Featured Card `<h2>` Lost Display Styling (P2 — Confirmed in `blogs-1440x900-fold.png`)
- **Cause**: `BlogsPage.tsx` uses `.interior-page`, while `portfolio.css:44` only scopes display `font-family: var(--editorial-display); font-weight: 650` to `.portfolio-page h2`. Consequently, `"What to check before a website migration"` renders in thin `Instrument Sans` `400` instead of bold `Sora 650`.
- **Fix**: Add `.interior-page h2` to the shared heading rule in `portfolio.css`.

### 3. Selected Work Monograms Look Like Unfinished Wireframe Placeholders (P2 — Confirmed in `home-selected-work.png`)
- **Cause**: Passing `monogramOnly` to `BrandLogo.tsx` sets `data-placeholder="true"`, triggering `.brand-logo-slot[data-placeholder=true] { border: 1px dashed #819ba7; }` (`selected-work.css:44`).
- **Visual effect**: `TFN`, `NVI`, and `TBC` sit inside dashed boxes that visually read as "missing image placeholder" rather than refined editorial monograms.
- **Fix**: Replace the dashed border with a solid hairline border (`1px solid #c5d4dc`) and subtle typographic styling when `monogramOnly` is used.

### 4. Expertise Deck Card Ghosting Overlap (P1 — Confirmed in `home-expertise-stage1.png`)
- **Cause**: `expertise.css:156` computes `opacity: calc(1 - var(--depth) * var(--depth))` while cards overlap via `position: absolute; inset: 0 12px 0 0`. At intermediate scroll positions (e.g., landing via `scrollIntoView`), Card 03's text (`"Performance Marketing"`) bleeds directly through Card 02's semi-translucent background, creating muddy unreadable double-text.
- **Fix**: Give `.expertise-card` a solid opaque base background (`#0e2033`) OR clamp inactive card opacity cleanly / switch to a crisp sticky tab-deck or horizontal grid without overlapping transparent text.

### 5. `Skip to content` Link Peeks Out Visually When Scrolled (P1 — Confirmed in `home-selected-work.png` & `contact-form-prepared.png`)
- **Cause**: `.editorial-skip` (`editorial.css:113-125`) uses `transform: translateY(-150%)` inside sticky `.editorial-header`. When scrolled, the negative offset places the dark blue pill inside the page canvas above the sticky header instead of hiding it completely.
- **Fix**: Hide `.editorial-skip:not(:focus)` with `clip-path: inset(50%); width: 1px; height: 1px; overflow: hidden;` and restore full appearance on `:focus-visible`.

### 6. Services 3-Column Card Heading Wrapping Asymmetry (P3 — Confirmed in `services-1440x900-fold.png`)
- On `1440px`, `"Search Engine Optimisation"` wraps to 2 lines while `"Social Media Marketing"` and `"Performance Marketing"` occupy 1 line, offsetting the description and pill rows vertically.
- **Fix**: Set `min-height: 2.35em` on `.service-pillar-card h2` at desktop widths so all 3 cards align horizontally across descriptions, tags, checklists, and buttons.

### 7. Homepage Scroll Length & Content Flow (P2)
- At `1440×900`, the homepage total height is **`8,003px`** (and **`8,723px`** at `390×844` mobile) largely because `#expertise` consumes `~2,000px` of scroll runway and `#everest` consumes `~2,150px` of scroll runway—accounting for **52% of total page height**!
- Additionally, there is no brief **About / Credibility snapshot** between *The Strategic Ascent* and *Blogs* on the homepage (Section 7 item #11), meaning visitors who scroll the full homepage never see Madhyam's BSc Computing + cross-market credentials unless they click `About` in the navbar.

### 8. Conversion & Contact Friction Assessment
- **Strengths**: Clear positioning, zero hype, upgraded Contact form with Company Name, Phone, and Interested Service dropdown, direct clickable Email + 2 Phone numbers in Footer & Contact page.
- **Friction points**:
  1. `/contact?service=` prefill bug breaks the high-intent *Services → Inquire* conversion funnel!
  2. `VITE_WHATSAPP_URL` is unset, removing the fast WhatsApp conversion channel expected by Nepal SME clients.
  3. `/contact` and `/book-audit` are nearly identical (`scrollHeight: 2813px` both); `/book-audit` would convert better with a concise "What You Receive in Your Free Audit" checklist (3 bullet deliverables) in the sidebar instead of identical generic "What happens next" copy.
