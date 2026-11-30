# Daymark color system

Six core colors, a dark-mode set, and four semantic colors. Neutrals carry about 85% of any surface; Signal is the sun and nothing else.

> CMYK values are naive conversions for briefing. Before any print run, have the printer match against coated and uncoated proofs and record Pantone references here.

| Name | Token | Hex | RGB | HSL | CMYK | Use |
|---|---|---|---|---|---|---|
| Chart Ink | `--dm-ink` | `#13283B` | 19, 40, 59 | 208° 51% 15% | 68 32 0 77 | Primary. Logo, headlines, primary buttons, horizon line. |
| Slate 700 | `--dm-slate-700` | `#3B4B5C` | 59, 75, 92 | 211° 22% 30% | 36 18 0 64 | Body text on light grounds. |
| Slate 500 | `--dm-slate-500` | `#5E6E80` | 94, 110, 128 | 212° 15% 44% | 27 14 0 50 | Secondary text, captions, metadata. Not below 14px on Survey Paper. |
| Hairline | `--dm-hairline` | `#C9D2DB` | 201, 210, 219 | 210° 20% 82% | 8 4 0 14 | Rules, borders, table dividers. Never text. |
| Survey Paper | `--dm-paper` | `#F2F4F6` | 242, 244, 246 | 210° 18% 96% | 2 1 0 4 | Default page ground. |
| White | `--dm-white` | `#FFFFFF` | 255, 255, 255 | 0° 0% 100% | 0 0 0 0 | Cards, documents, print stock. |
| Signal | `--dm-signal` | `#C2410C` | 194, 65, 12 | 17° 88% 40% | 0 66 94 24 | The sun. Verified and flagged marks only. Max ~5% of any surface. Never a button fill. |
| Signal Light | `--dm-signal-light` | `#FF8A4C` | 255, 138, 76 | 21° 100% 65% | 0 46 70 0 | Signal on Ink or Night grounds (dark mode, reversed logo). |
| Night | `--dm-night` | `#0E1924` | 14, 25, 36 | 210° 44% 10% | 61 31 0 86 | Dark-mode ground. |
| Night Surface | `--dm-night-surface` | `#152534` | 21, 37, 52 | 209° 42% 14% | 60 29 0 80 | Dark-mode cards. |
| Mist | `--dm-mist` | `#E7ECF1` | 231, 236, 241 | 210° 26% 93% | 4 2 0 5 | Text and reversed logo on dark grounds. |
| Success | `--dm-success` | `#1E7148` | 30, 113, 72 | 150° 58% 28% | 73 0 36 56 | Cleared / reconciled. Always with the verify icon. |
| Warning | `--dm-warning` | `#8F5600` | 143, 86, 0 | 36° 100% 28% | 0 40 100 44 | Needs review. Always with the exception icon. |
| Error | `--dm-error` | `#B3261E` | 179, 38, 30 | 3° 71% 41% | 0 79 83 30 | Mismatch / failed rule. Always with the flag icon. |
| Info | `--dm-info` | `#1F5C94` | 31, 92, 148 | 209° 65% 35% | 79 38 0 42 | Neutral system notes, links in product UI. |

## Contrast (WCAG 2.2)

| Foreground | Background | Ratio | Text ≥4.5 | Large/UI ≥3 |
|---|---|---|---|---|
| Chart Ink | White | 15.06 | Pass | Pass |
| Chart Ink | Survey Paper | 13.66 | Pass | Pass |
| Slate 700 | Survey Paper | 8.12 | Pass | Pass |
| Slate 500 | White | 5.23 | Pass | Pass |
| Slate 500 | Survey Paper | 4.74 | Pass | Pass |
| Signal | White | 5.18 | Pass | Pass |
| Signal | Survey Paper | 4.70 | Pass | Pass |
| White | Signal | 5.18 | Pass | Pass |
| White | Chart Ink | 15.06 | Pass | Pass |
| Signal | Chart Ink | 2.91 | **Fail** | **Fail** |
| Signal Light | Chart Ink | 6.45 | Pass | Pass |
| Signal Light | Night | 7.60 | Pass | Pass |
| Mist | Night | 14.93 | Pass | Pass |
| Mist | Night Surface | 13.12 | Pass | Pass |
| Success | White | 5.98 | Pass | Pass |
| Warning | White | 6.00 | Pass | Pass |
| Error | White | 6.54 | Pass | Pass |
| Info | White | 6.96 | Pass | Pass |
| Success | Survey Paper | 5.43 | Pass | Pass |
| Warning | Survey Paper | 5.44 | Pass | Pass |
| Error | Survey Paper | 5.93 | Pass | Pass |
| Info | Survey Paper | 6.31 | Pass | Pass |
| Hairline | White | 1.53 | **Fail** | **Fail** |

## Rules

- **Signal on Chart Ink is disallowed** (2.91). On any Ink or Night ground, the sun switches to Signal Light.
- Signal is never a button fill, a headline color, or a background. Primary buttons are Chart Ink with White text.
- Status never relies on color alone. Each semantic color travels with its icon: verify, exception, flag, info.
- Hairline is for 1px rules only.
- No gradients, tints of Signal, or transparency on the logo.

## Dark mode

Night ground, Night Surface cards, Mist text, Slate 400 `#9AAABA` for secondary text (7.47 on Night), Signal Light for the sun. Semantic colors lighten: success `#5FC48E`, warning `#E3A93C`, error `#F2837B`, info `#7DB3E8` (all ≥ 6.1 on Night Surface).
