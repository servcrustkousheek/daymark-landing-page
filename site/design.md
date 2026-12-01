# Design: Daymark

The locked system. Every Hallmark run reads this first and pages share it. Change it on purpose; the file is the rule.

## System
- Genre: modern-minimal
- Shape of the first page: custom, the horizon ledger (promise above a full-width horizon rule, the record below)
- Theme: custom brand (vibe: "survey chart, inspection report, calm and exact"), from `identity/` (colors.md, typography.md, motion.md)
- Axes: light/grotesk-sans/warm · posture: restrained (Signal under 5% of any screen)
- Pages: home (queue ledger, comparison, finder) and ten area pages that share one shape (area ledger, services table, checked chain, questions); privacy and terms as plain prose.

## Tokens
`tokens.css` is the source of truth. The roles:
```css
:root {
  --color-paper: oklch(96.6% 0.006 248);  --color-paper-2: oklch(99.3% 0.003 248);  --color-paper-3: oklch(93.6% 0.010 248);
  --color-ink: oklch(26.9% 0.045 247.5);  --color-ink-2: oklch(40.6% 0.035 250.2);  --color-muted: oklch(53.2% 0.034 251.5);  --color-rule: oklch(86% 0.016 248);
  --color-accent: oklch(55.3% 0.174 38.4);  --color-accent-ink: oklch(99.3% 0.003 248);  --color-focus: oklch(55% 0.19 38.4);
  --font-display: "IBM Plex Sans";  --font-body: "IBM Plex Sans";  --font-outlier: "IBM Plex Mono" (codes, citations, amounts only);
  --radius-card: 6px;  --radius-input: 4px;  --rule-hair: 1px;  --rule-horizon: 2.5px;  --shadow-card: 0 1px 2px oklch(20% 0.01 248 / 0.05);
}
```
Dark mode swaps the same roles (Night, Night Surface, Mist, Signal Light) under `prefers-color-scheme: dark`. The ink close band uses `--color-band*`.

## Brand rules that bind every page
- Signal orange is the sun only: the logo, the last station of the chain, citation underlines. Never a button, a heading or a fill.
- Status never by colour alone: flag (mismatch or held), exception (with reviewer), check (signed off).
- Mono sets codes, IDs, citations and amounts. Labels are body face, sentence case, untracked.
- No em or en dashes anywhere. No invented numbers, customers or quotes.

## Controls
- Primary: Chart Ink fill, Paper text · radius 4px · height 48px. One primary action per screen.
- Secondary: transparent, hairline outline · same radius and height. On the ink band: Mist fill, Ink text.

## Motion
- Character: calm. One reveal per page (sample rows settle, 8px rise, 60ms stagger). Decelerating easing `cubic-bezier(.2,0,0,1)`, never a bounce, figures never count up. Under reduced motion everything ends at once.

## Variants
- Motion moments (all decelerate, none bounce, figures never count up; reduced motion shows every end state):
  1. Logo build in the nav, once per visit (horizon, sun, reflection; 1200ms).
  2. Live ledger in every hero: queued, scanned, flagged, verified (check stroke and Signal underline sweep), final; loops with a Pause control and shows the finished state whenever paused, hovered, focused or off-screen.
  3. Source preview on every citation: a popover document with the cited line under a 12% Signal band.
  4. Home only: one pinned scroll chapter (scroll-choreography § 1) moving a sample document from scope to signed off, the sun rising behind the horizon.
  5. Close band: the Meridian at scale, its sun rising once when the band arrives. The sun is Signal Light here by the brand rule: Signal on Chart Ink fails contrast (2.91:1), so on Ink or Night grounds the sun switches to Signal Light.

## Exports
`tokens.css` in this project.
