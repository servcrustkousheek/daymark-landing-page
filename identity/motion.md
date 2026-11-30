# Daymark motion

Motion should feel like a precise instrument settling into place. It is short, it decelerates, and it never bounces.

| Token | Value | Use |
|---|---|---|
| `--dm-ease` | `cubic-bezier(.2, 0, 0, 1)` | Default for everything entering or moving |
| `--dm-ease-exit` | `cubic-bezier(.4, 0, 1, 1)` | Elements leaving |
| `--dm-fast` | 100ms | Hover, focus, toggles |
| `--dm-base` | 200ms | Panels, menus, row expansion |
| `--dm-slow` | 400ms | Page-level transitions, brand moments |

## Choreography
- Things enter by fading in and travelling 8px from the direction of their cause. They exit by fading only, at 0.75× the duration.
- Stagger lists by 30ms, capped at 6 items.
- Never animate numbers counting up. Figures appear in their final state, because a ticking count undermines trust in them.

## Brand moments
1. **Logo build (1200ms):** the horizon draws left to right (0–400ms), the sun rises from behind the line (300–800ms), then the reflection arc traces in from both ends (700–1200ms). Used for the video end card, app launch and the page-load hero.
2. **Verify (400ms):** when a reviewer signs off, the row's status icon draws its check stroke and a Signal underline sweeps under the cited figure once.
3. **Citation highlight (200ms):** clicking a citation scrolls the source PDF and a Signal-tinted band (12% opacity) settles onto the exact line.

## Reduced motion
Under `prefers-reduced-motion: reduce`, every animation is replaced by its final state, or by a 100ms opacity fade where a change of state would otherwise go unnoticed. The logo is shown fully drawn.

## Performance
Animate only `transform`, `opacity`, `stroke-dashoffset` and `clip-path`, and test at 60fps on a mid-range laptop.
