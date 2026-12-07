# 12 — Independent Contemporary Design Research

Benchmarked Madhyam Shakya's portfolio against top contemporary editorial consultant portfolios, boutique strategy studios, and typographic showcases curated across **Awwwards**, **SiteInspire**, **Godly**, and **A1 Gallery**.

## Reference Benchmarks & Extracted Design Principles

| Reference Source / Archetype | URL | Key Principles Observed | Adaptation for Madhyam Shakya |
|---|---|---|---|
| **SiteInspire — Minimal / Editorial Portfolios** | `https://www.siteinspire.com/websites?categories=108&styles=11` | Strict 1px architectural hairline grids, generous whitespace, calm typographic hierarchy where words carry authority over decorative effects. | Already aligned with Madhyam's editorial paper + hairline grid; strengthen by removing dashed placeholder borders on `TFN`/`NVI`/`TBC` and unifying blog `<h2>` weight. |
| **Godly — Typographic & Studio Portfolios** | `https://godly.website/` | High-contrast display + italic serif accents, fast immediate above-the-fold clarity with zero splash-screen friction, subtle hover underline/arrow micro-interactions. | Directly validates removing the 3.45s `SplashIntro` modal so visitors immediately experience *"Strategy before spend."* on frame 1. |
| **Awwwards — Minimal & Portfolio Collections** | `https://www.awwwards.com/websites/minimal/` | Restrained dark-to-light section pacing (alternating editorial paper with deep slate/navy focal sections), compact interactive tabbed service showcases rather than exhausting 2,000px sticky scroll traps. | Apply to `ExpertiseShowcase` — keep the dark card visual impact while eliminating the 2,000px scroll runway, card ghosting, and `inert` traps. |
| **A1 Gallery — Typographic Portfolios** | `https://www.a1.gallery/` | Index-table style case study listings with crisp metadata columns (Client · Discipline · Market · Outcome) that signal analytical rigor for strategists and consultants. | Ideal direction for elevating Selected Work & Work Index cards with scannable metadata rows without inflating page height. |
| **Linear / Stripe Editorial Craft Patterns** | `https://linear.app` / `https://stripe.com` | Zero-jank CSS transforms, instant perceived load (`FCP < 1s`), crisp monochrome-to-color logo walls, structured diagnostic checklists on conversion pages. | Apply to `/book-audit` (add a 3-item "What Your Free Audit Includes" visual checklist in the sidebar) and performance-first animation discipline. |

## What Sets Great Strategist Portfolios Apart from Agency Templates

1. **Instant Credibility (No Splash Gate)**: Senior clients and founders want clarity in <1 second, not a 3.5-second typewriter gate.
2. **Proof of Thinking, Not Just Deliverables**: Madhyam's *Illustrative Workflow* (`Search discovery → Relevant content → Inbound enquiry`) and *The Strategic Ascent* are major differentiators—preserving them while making their underlying DOM & JS lean puts the portfolio well ahead of typical templates.
3. **Human Anchor on the Homepage**: High-converting independent consultant sites include a concise **2-paragraph "Why work with me" / computing + marketing proof block** directly on the homepage (linking to `/about`) so visitors don't have to leave the scroll flow to trust the person behind the strategy.
