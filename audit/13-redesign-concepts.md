# 13 — Redesign & Improvement Concepts (Isolated Previews)

Per Section 6 & 17, below are concrete design directions for the three sections that benefit most from structural refinement—while preserving Madhyam's approved visual identity (`#f6f5ef` paper, `#122337` navy, `#305978` Georgia italic, `#a75b30` copper).

Two interactive HTML/CSS concept prototypes have been created in **`audit/concepts/`** (completely isolated from `src/`):
- `audit/concepts/expertise-clean-deck.html`
- `audit/concepts/selected-work-editorial-index.html`

---

## Concept A — Expertise Showcase: Opaque Interactive Tab Deck (Replacing `inert` Scroll-Hijack Stack)

- **Problem Solved**: Eliminates card ghosting (`home-expertise-stage1.png`), removes `inert` blocks on `/services/social-media-marketing` and `/services/performance-marketing` (fixing Agentic Tasks #4 & #5), and trims `~1,300px` of excess desktop scroll runway.
- **Direction 1 (Recommended — Interactive Opaque Tab Panel)**: Keep the exact 2-column layout (left index `01 SEO`, `02 Social media`, `03 Performance`, `04 Work together` + right rich dark card), switch cleanly on click/keyboard arrow keys with a crisp `220ms` crossfade on an opaque card surface, and expose direct links to all services in the DOM without `inert`.
- **Direction 2 (Alternative — 2×2 Architectural Grid)**: Display all 4 dark cards simultaneously in a balanced 2×2 Swiss grid (`~780px` total height, zero interaction required to see all services, 100% agent-discoverable on frame 1).
- **Preview**: Open `audit/concepts/expertise-clean-deck.html`.

## Concept B — Selected Work: Crisp Typographic Monogram Cards & Editorial Metadata Row

- **Problem Solved**: Replaces the dashed `data-placeholder="true"` wireframe borders around `TFN`, `NVI`, and `TBC` (`home-selected-work.png`) with intentional editorial monogram badges (solid hairline border, copper dot accent, market/scope tag) and fixes WCAG 2.5.3 `label-content-name-mismatch` via a stretched heading link.
- **Preview**: Open `audit/concepts/selected-work-editorial-index.html`.

## Concept C — Differentiated `/book-audit` Conversion Sidebar

- **Problem Solved**: Currently `/book-audit` and `/contact` look nearly identical (`scrollHeight: 2813px` both).
- **Recommendation**: Keep the same clean 2-column Contact grid, but on `/book-audit` swap the generic sidebar "What happens next" card for a high-trust **"What Your Free Audit Covers"** checklist:
  1. **Technical & Indexing Snapshot** — Crawl blockers, heading & metadata review.
  2. **Search & Content Gap Map** — Top 3 missed buyer-intent opportunities.
  3. **Conversion & Tracking Check** — Quick review of enquiry friction and GA4 readiness.
- **Expected Conversion Impact**: Clarifies tangible value without inventing fake metrics or agency hype.
