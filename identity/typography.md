# Daymark typography

| Role | Face | Weights | Notes |
|---|---|---|---|
| Display and body | IBM Plex Sans (variable, wght 100–700, wdth 85–100) | 400, 500, 600 | Engineered and impartial, the tone of an instrument panel or an inspection report. |
| Proof and data | IBM Plex Mono | 400, 500 | Citations (`p.14 · L.22`), amounts, IDs, timestamps, labels. |

**License:** SIL Open Font License 1.1 for both. No pageview, app or embedding fees, and they can be used freely in third-party tools such as decks, email, PDFs and the product.

**Loading:** `https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&display=swap`, or self-host the WOFF2 files from github.com/IBM/plex.

**Fallbacks**
- Sans: `"IBM Plex Sans", -apple-system, "Segoe UI", Helvetica, Arial, sans-serif`
- Mono: `"IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`

## Scale (1.2 ratio, rounded to whole pixels)
| Step | Size / line height | Weight | Use |
|---|---|---|---|
| Display | 48 / 1.1, −0.015em | 600 | Hero, one per page |
| H1 | 40 / 1.15 | 600 | Page titles |
| H2 | 32 / 1.2 | 600 | Section titles |
| H3 | 24 / 1.25 | 600 | Card and panel titles |
| Lead | 19 / 1.5 | 400 | Intro paragraphs |
| Body | 16 / 1.55 | 400 | Running text, max 65ch |
| Small | 14 / 1.5 | 400/500 | UI text, table cells |
| Label | 12 mono / 1.4, +0.06em, uppercase | 400 | Eyebrows, metadata, status tags |

## Rules
- Every figure in product and reports uses `font-variant-numeric: tabular-nums`. Currency amounts are set in Plex Mono.
- A citation is always Mono, underlined in Signal (1.5px), and links to the exact page and line.
- Use sentence case for headlines. Uppercase is reserved for mono labels and the wordmark.
- No italics for emphasis in UI. Use weight 500 instead.
