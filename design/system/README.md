# Pipdeck design system

The claude.ai design system is generated: `node design/system/gen-ds.mjs --assets` writes the plates and bot SVGs to upload (`artifact/upload/`), their upload ids go in `artifact/blobs.json`, and `node design/system/gen-ds.mjs` writes `artifact/project/` (tokens in the page's list shape, the brand book from `ds-readme.md`, the cover from `ds-cover.html`, previews drawn by `gen-boards.mjs`'s own `deckHtml()` and stylesheet). Publish `artifact/project/` with `artifact/` as the root.

The look of the deck, in one place. `tokens.json` holds the values; this page says what they are for and the rules that go with them. The requirements behind them are in `product-brief.md` (N-5, K-2, K-7, K-9, K-11, K-13, A-3, A-11; version 36).

## Where things come from

| Part | Source of truth | Copies that must follow it |
|---|---|---|
| Plate, keys, strip, light | `design/render/deck3d.html` | `tokens.json`, the mockup generators, the app |
| Island type, colours, layout | `apps/mobile/src/island` (`parts.tsx`, `views.tsx`, `Island.tsx`) | `tokens.json`, the mockup generators |
| Bots | `design/brand/clay.js` (board: `clay-bots.html`) | `apps/mobile/src/island/clay.ts` |
| Values | `tokens.json` | the published Design System on claude.ai ("Pipdeck", https://claude.ai/artifact/Df3usWgSJqmvf5i6boUwJR), built by `gen-ds.mjs` |

When one of these changes, change `tokens.json` in the same piece of work.

## The look in one paragraph

One slab of satin-anodised dark aluminium, with the wells, the screen and the effort strip cut into it. Every cut edge has a narrow polished chamfer. Soft-edged keycaps sit in the wells, lit from above and to the right. The action keys are matte dark grey, Allow is matte blue, and the six number keys are tinted glass over a pale face, glowing in their session's colour. Legends are etched into the caps. The screen is flush black glass. Nothing on the plate changes except lights and the press movement (K-3).

## Rules

1. **One property, one job.** A session is shown by its bot's character and by its key's colour. Its state is shown by the bot's face and by the key light's rhythm. Colour never carries the state, so no state depends on telling hues apart.
2. **Keys never change.** Each key keeps its legend, place and finish. Only its light and its press movement change. No icons or logos on keys.
3. **One tinted key.** Allow is the only coloured cap.
4. **Etched legends.** Words at 15 points, semibold; numbers at 25 points. Each has a dark edge above and a light edge below (`color.legend.etch*`). A key that does nothing has its legend at `legend.unlit`.
5. **The island is the only place for changing content.** It rests narrow (240) on the session list and widens to 320 when there is something to read. The keys slide with it (grid left 268 → 348).
6. **Bots are 32 points** in every row, header and card.
7. **Cheap to draw.** Draw frames once and move them with native transforms and opacity, with no per-frame JavaScript. The plate and caps are static: render them once (as images or one drawing) instead of keeping a live 3D scene. The key-light rhythms are opacity loops.
8. **Status words and badges** inside the island use the iOS system colours in `color.badge`. They are the only place those hues appear.

## Key lights (A-3)

The light is the session's bot body colour (`color.bot.body`), and its level follows `motion.keyLight`:

| State | Rhythm |
|---|---|
| Idle | dim, 0.12 |
| Thinking | breathing, 0.25–0.85 over 2.6 s |
| Running | shimmer, 0.62–0.92 over 0.9 s |
| Needs approval | blink, on and nearly off every 0.8 s |
| Finished | steady, 0.95 |
| Error | steady 0.9, double flicker every 2.2 s |

The light is a soft glow rendered under the glass (`plate/*-lit.png` from `deck3d.html?plate&lit`; the app fades that frame in by the level), never painted over the cap or filling it (the user, 2026-12-03: a tinted cap with a lit rim was tried and rejected). The glow is 0.7 × level at its centre and 0.36 × level at its edge, spilling a little onto the well, and the dot 0.25 + 0.75 × level.

## Geometry

- Screen 874 × 402 (iPhone 17, landscape). Island at x 14, 18 from the top and bottom (366 tall). Half-height results: 320 × 170, centred, corner 36.
- Camera side: content starts 44 points into the screen (cutout 37 + 7). Nothing is placed beside the camera. The link glyph (a monitor for this PC, a cloud for a cloud link, 15 points in a 26-point disc at 12% white) and the usage ring (26) sit side by side, 8 apart, at the end of the first line in the top right-hand corner. Rows sort: waiting, working, finished and error, asleep, unassigned. Asleep rows use `island.textSecondary` at weight 500; an unassigned row has a 32-point dashed ring (1.5, 28% white) and its text at 30% white. No row numbers; the list is titled "Pips". A working row shows only its step, one line, in -ing form.
- Key grid: 5 × 4, 10-point gaps, from y 18 to 384 (the island's margins), and from x 268 (narrow) or 348 (wide) to 812.
- Cap: 3 points in from its well at the top and sides, 6 at the bottom; well corner 13.

### Corners are derived, never typed in

`concentric(outer, pads, { border, own })` (the user, 2026-12-03, from a reference chart). With d the distance between the edges, counting the outer shape's border: concentric (outer - d) while close; never below half the outer corner; then easing linearly back to the shape's own radius from d = 1.25 x outer to d = 2 x outer. The smaller inset of a corner sets d for the concentric part, and the larger sets it for the ease. Insets are measured from the outer shape's outer edge, so they already count its border. Where two sides differ. Only the outermost corners are values (`device.displayCorner`, `keyWell.radius`, the half island's 36); everything inside them comes from the rule (`layout.concentric.chain`):

| Corner | From | Result on iPhone 17 |
|---|---|---|
| Full-height screen | display 62, insets 14 (camera side) and 18 (top, bottom): 62 - 14 | 48 |
| Screen's opening in the slab | screen, gap 3 outward (`around`: inner + gap) | 51 |
| Keycap | well 13, inset 3: 13 - 3 | 10 |
| Glass face under the cap | keycap, inset 2: 10 - 2 | 8 |
| Light under the cap, press ring | the cap, the well (not nested) | 10, 13 |

### Padding is optical

Text's visible edge is its cap height (Allo: 0.74 em, `type.capHeight`), so side padding = vertical padding + (line height - cap height) / 2, and an icon sits in a square one line-height tall with the gap beside it equal to the vertical padding (the user, 2026-12-03).

**Controls are computed, not typed in.** `layout.control` gives each control only a text style and `padYEm`, its vertical padding in ems of that text (half an M, so the whole control scales with its text), plus a border, a gap and its own radius. Everything else is derived: side padding by the rule above, height = line height + 2 x padY, icons a line-height square with padY beside them, a pill's radius height / 2, a border counted inside the padding, and a control in its parent's corner takes the corner rule capped at a pill. Change a text style or a padY and every size follows. Current results at 0.5 em: button 15/20, 7.5 above and below, 35 tall, sides 10.95; island box 17/23, 8.5 and 13.71 (13/20 code: 6.5 and 11.69); folder field 15/20, 20-point icons with 7.5 on every side; option 15/20, 7.5 and 11.95; chip 12/16, 28 tall, 6 and 9.56. The sheet is a container: padY 14 points, sides 18.71, own corner 24 and 44 where it meets the display's corner. Keys keep their 10-point pad to the legend (a cap's size is set by the grid, not by its text). On a key (`layout.keyPad.y` 10): the 15/18 legend 10 from the bottom and 13.45 from the side; a glyph in an 18-point square at 10; the light (`layout.keyDot`, 6) centred where a glyph would be; the 11/13 hint's cap top level with the legend's side gap. `gen-boards.mjs` reads tokens.json directly; `deck3d.html` fetches it.

A phone with another display corner gets its own screen corner from the same insets. `deck3d.html` and `gen-boards.mjs` both compute these; the app must too.
- Effort strip: 22 wide, centred at x 843, as tall as the Allow cap, inside a 1.4-point steel ring.

### Corner marks match

The link glyph and the usage ring (`layout.mark`) are one size (26), one colour (`color.island.mark`) and one weight: the glyph's stroke is the ring number's stem (`type.stem`, Allo measured in Chrome: 0.08 em at 400, 0.10 at 500, 0.11 at 600), so at 11/600 it is 1.94 viewBox units on a 15-point glyph. The number is centred on its cap height (`text-box: trim-both cap alphabetic`; in the app, offset by half of ascender minus cap height), so its digits sit level with the glyph's centre (the user, 2026-12-03: the 62 sat off centre, white and heavier-looking than the glyph).

### Exits finish

A view, row, bot or sheet is removed only after its exit animation ends (`motion.exit`, from the Ariakit newsletter, 2026-12-03): the screen narrows before the list is swapped back, a bot pops out (`motion.botPopOut`, 200 ms to 0.6 and transparent) before its row fades (`motion.rowLeave`, 300 ms), and the rows below close the gap after that. A plain fade is opacity over 0.3 s.

## Not settled

- How the app draws the plate and caps (pre-rendered images, or a hybrid). The brief prefers flat frames.
- What older iPhones and Android show (S5).
- How the island shows usage (K-13): proposed as a 26-point ring (3.5-point stroke, amber on a 16% white track) with the percentage in its middle, in the top right-hand corner at the end of the first line: the closest limit on the list, the agent's own in a session view.
- Whether the Live Activity's dots can carry the light rhythms (K-12).
