# Daymark logo: Meridian

A circle divided by the horizon. Above the line is a solid sun in Signal orange, which is the finished outcome the client sees. Below the line is an outlined reflection in Chart Ink, which is the record that backs the outcome up. The horizon is the fixed reference line.

## Construction (display master, 48-unit grid)
| Part | Spec |
|---|---|
| Sun | Upper semicircle, centre (24, 25), r = 13, solid fill |
| Horizon | y = 25, x 5 → 43 (overhang 6 = 0.46r each side), stroke 2.5, butt caps |
| Reflection | Lower arc, r = 13, stroke 2.0. Starts 3 units below the horizon so it never touches the line |
| Wordmark | "DAYMARK", IBM Plex Sans Medium (500), outlined, tracking +160/1000 em, cap height = 14 units in the horizontal lockup |

## Optical masters
- **Display (`glyph.svg`)** for 32px and up.
- **Small (`glyph-small.svg`, 24-unit grid)** for 16–24px. At this size the reflection arc closes up into a bowl, so it is replaced by one short bar (x 7 → 17, y 19). The mark still reads as a sun over water. Favicons, tab icons and in-app avatars use this master.

## Files
- `glyph`, `glyph-small`, `wordmark`, `lockup-horizontal`, `lockup-stacked`: each comes as primary, `-reversed` (Mist + Signal Light, for Ink/Night grounds), `-mono` (all Chart Ink) and `-mono-white`.
- `favicon.svg` switches colors with `prefers-color-scheme`. `app-icon.svg` is the small master on an Ink tile.
- `png/`: favicon 16/32, glyph 64/512, app icon 180/512, lockups at 1024.

## Clear space and minimum size
- **Clear space:** keep at least **r** (the sun's radius, 13/48 of the glyph height) empty on every side of every lockup.
- **Minimum size:** horizontal lockup 96px wide on screen / 25 mm in print. Glyph 16px (use the small master below 32px). Stacked lockup 64px wide / 18 mm.

## Don't
- Recolor the reflection orange, or the sun any color other than Signal, Signal Light or a one-color version.
- Let the reflection arc touch the horizon line.
- Add rays, gradients, glows, shadows or outlines.
- Use the display master below 32px.
- Rotate the mark, or place it on photography without an Ink or Paper plate behind it.
- Retype the wordmark in a live font. Always use the outlined files.
