# Pipdeck portrait mode spec

Written by the owner, 2026-12-03 (copied from the owner's Claude Doc "Pipdeck portrait mode spec" on 2026-12-04 so it lives in the repo). Tracked as issue #29. Settle the open questions at the end with the owner before building. When it's built, update `product-brief.md` P-1 and open decision 1 in the same piece of work.

## Goal and scope

Add a portrait layout to Pipdeck. When the phone is held upright, the screen stays the same component at the same size and simply sits turned, wide across the top under the Dynamic Island. Only the keys and the model picker get rearranged.

- **Stays the same:** the screen component (size, frame, corner radii, recess), every key's art and style, the clay pips, colours, the slab, motion (drum roll, resting pip), and all behaviour.
- **Changes:** where the screen sits, which way its contents read, the key grid's arrangement, and where the model picker sits.
- **Not in scope:** new keys, new screens, restyling, or new motion.

The mockup that goes with this spec is a picture of the idea, not a pixel spec. Spacing, sizes and radii come from the design tokens and the rules below, never from the mockup.

## Screen

The screen is today's island at today's size, 240 x 366 points, turned so it is 366 wide and 240 tall. It keeps its distances from the camera edge (14) and the display edges (18), so it fills the top of the phone exactly: 402 - 2 x 18 = 366.

| Measure (points) | Landscape today | Portrait |
|---|---|---|
| Display | 874 x 402 | 402 x 874 |
| Screen size | 240 w x 366 h | 366 w x 240 h |
| Screen position | x 14 from the camera edge, y 18 to 384 | y 14 from the top, x 18 to 384 |
| Camera cutout | x 14, y 139, 37 x 125 | x 138.5, y 14, 125 x 37 (Dynamic Island, centred) |
| Screen corner | 48 (62 - 14) | 48 on all four corners, unchanged |
| Opening in the slab | screen + 3, corner 51 | the same, rotated |

- The camera is always at the top in portrait, so there is no mirroring. Upside-down portrait is not supported (the iPhone default).
- The display content inside turns to read upright. Nothing about the screen's frame, recess, glass or corner radii changes.
- Derive the portrait numbers from the device tokens by rotation (`T.device`, `T.layout.island`). Don't type them in.

## Screen contents

The camera now sits at the top centre of the screen instead of on its long side. Everything that hugged the camera in landscape moves to the two ears beside it.

- **Left ear, title:** the list's title ("Pips") or the session's project name. About 92 pt wide in the mockup. One line, truncates. Same type style as today.
- **Right ear, marks:** the link mark and the usage ring, same size (26 pt) and gap (8 pt) as today. Place them with the existing MARKS_RIGHT rule (mark centre at SCREEN_R from the corner), measured from the top-right corner.
- **State word:** the session's state word ("needs you", "working" and so on) goes on the first line under the camera, because name plus state won't fit in one ear. See open questions.
- **Content top:** content starts below the camera. The camera padding (PAD_CAMERA) becomes the top padding in portrait, instead of the side padding it is in landscape. The far padding (VIEW_PAD.far) becomes the left and right padding.
- **List view:** the 6 rows per page become 2 columns of 3 rows. Row height (46), row gap (9), row radius (14) and row contents stay as they are; only the column width changes. Page dots stay centred at the bottom, and swiping left and right still pages.
- **Session, request, transcript, effort and result views:** same order and parts, just wider and shorter. Boxes keep their style and scroll when long, as today.
- **Resting pip:** still rests at the screen's bottom edge with its eyes showing (PIP.size and PIP.rest unchanged). In portrait that edge is the one next to the keys. It sits PIP.inset from the left corner, and PIP_CLEAR still keeps content clear of its head.
- **Drum roll, pop and peek:** unchanged. Old content rolls up and out, new content rolls in from below.
- **Pair view:** the camera box becomes wider than tall. Its corners follow the concentric rule, as in landscape.
- **Jiggle clip:** the "nothing to do" jiggle stays clipped to the screen opening, same as the landscape fix.

## Keys

The landscape grid is 5 columns by 4 rows beside the screen. In portrait it becomes 3 columns by 6 rows below the screen. The same keys, the same art and the same actions; only their positions change.

| Row | Column 1 | Column 2 | Column 3 |
|---|---|---|---|
| 1 | Session 1 | Session 2 | Session 3 |
| 2 | Session 4 | Session 5 | Session 6 |
| 3 | Always allow | Explain | Run tests |
| 4 | Cancel | Redirect (2 wide) | Redirect |
| 5 | Allow (2 x 2) | Allow | Deny |
| 6 | Allow | Allow | Send |

- **Grid box:** x 18 to 384 (the screen's width), y 268 to 812. The top is the screen's bottom (254) plus the same 14 pt gap the screen has to the keys in landscape. The bottom leaves room for the model picker.
- **Cell size:** the existing formula with the new counts. Column width (366 - 2 x 10) / 3 = about 115.3; row height (544 - 5 x 10) / 6 = about 82.3. Landscape cells are about 100.8 x 84, so keys get a little wider and stay about as tall. Gap stays 10.
- **Spans:** Allow stays 2 x 2 and Redirect stays 2 wide. Deny and Send, 2 wide in landscape, become 1 cell each so they stack beside Allow.
- **Number keys:** read 1 2 3 / 4 5 6 left to right, top to bottom. No mirroring in portrait.
- **Unchanged:** caps, wells (keyWell r13), cap insets (keyCap 3/3/6), legends and which side they sit on, glyphs, the mic and its "hold to talk" hint, lights, glow, press feel, saved-reply slots and what each key does.
- **Plate:** keys are still cut from a prebaked plate render, so portrait needs its own plate with wells at these positions. See implementation notes.

## Model picker

The model picker (the effort strip) stays at the bottom of the deck, laid on its side so it runs across.

- **Position:** horizontal, centred on y 843 (the same 31 pt from the edge as its landscape centre, strip.cx 843), 22 pt tall. That leaves 20 pt to the display edge and 20 pt to the bottom row of keys.
- **Length:** the same length it has in landscape. Centred across the deck in the mockup; see open questions.
- **Look and behaviour:** same art, same steps, same feel (feel.stepPts). Only the drag axis turns, from up and down to left and right.
- **Direction:** proposed: drag right for more effort, left for less (landscape is up for more).

## Spacing and design rules

The mockup shows where things go, not exact sizes. Every number in the build comes from the design tokens and rules, not from the picture.

- **Tokens first:** add portrait values next to the landscape ones in design/system/tokens.json and read them through tokens.ts. No hard-coded numbers in components.
- **Same style:** no change to any component's look. Colours, slab (number-key grey), key caps, type, pips and motion stay exactly as in landscape.
- **Gaps kept:** screen to keys stays 14 pt, display edges stay 18 pt, key gap stays 10 pt.
- **Corners:** every corner follows the concentric rule with its ease, as today. The screen keeps corner 48 and its opening corner 51; nested boxes derive from those.
- **Lists and boxes:** row, box and mark sizes stay as they are; only how many fit across changes.

## Implementation notes

These point at the files involved, as they stand on main (2026-12-04).

1. **Orientation (native):** apps/mobile/app.json has "orientation": "landscape". Change it to "default" so the app can turn. This is a native change, so it needs a new build, not an EAS update. Keep upside-down portrait off.
2. **Portrait plate:** design/render/deck3d.html renders the landscape plate (assets/plate/narrow.png plus the glow-cap and glow-spill masks). Add a portrait render at 402 x 874 with wells at the new key positions, and export it the same way (for example assets/plate/portrait.png and its masks).
3. **Tokens:** add a portrait block to design/system/tokens.json (screen box, grid box with cols 3 and rows 6, strip box) and expose it in apps/mobile/src/island/tokens.ts.
4. **Geometry:** in apps/mobile/src/deck/geometry.ts add a portrait key table (the layout under Keys) plus plateKeysPortrait() and stripBoxPortrait(), using the same cell formula as plateKeys(). Portrait never uses mirrored().
5. **Deck:** apps/mobile/src/Deck.tsx picks landscape or portrait from the window's shape (taller than wide means portrait) and switches plate, keys, strip and scale (min(window.w / 402, window.h / 874) in portrait).
6. **Camera side:** apps/mobile/src/useCameraSide.ts returns 'left' or 'right' today. Add 'top' for portrait, and have the screen's padding helper treat 'top' as top padding.
7. **Island:** apps/mobile/src/island/Island.tsx and views.tsx get the top-camera layout from Screen contents: title in the left ear, marks in the right ear, list in 2 columns, resting pip at the bottom edge.
8. **Model picker:** apps/mobile/src/deck/EffortStrip.tsx takes an axis, reading g.dx instead of g.dy when horizontal.
9. **State:** keep everything across a turn (open view, scroll, selection, effort, a held talk key). Rotating only re-lays out.
10. **Motion:** add no new motion for the turn itself. Use the system's rotation.
11. **Testing:** run the stills workflow at a 402 x 874 viewport for every view, plus landscape both ways to check nothing moved there. Check VoiceOver order reads screen, then keys row by row, then the picker. Builds run in the cloud.

## Open questions

Defaults are what the mockup shows. Settle these with the owner before building.

1. **Picker position:** centred across the deck, or lined up under Allow (where it sits beside Allow in landscape)? Default: centred.
2. **Picker direction:** drag right for more effort? Default: yes.
3. **Deny and Send:** one cell each beside Allow, or keep them 2 wide by changing the grid? Default: one cell each.
4. **Resting pip:** bottom-left, or centred on the bottom edge? Default: bottom-left.
5. **Long names:** truncate the title in the left ear, with the state word on the line below? Default: yes.
6. **Saved-reply order:** Always allow, Explain, Run tests in row 3, or another order? Default: as shown.
7. **Turning:** plain system rotation, or a custom transition? Default: system rotation, no new motion.
