Pipdeck turns the phone beside the keyboard into a deck for coding agents: one landscape screen, a black island beside the camera, and twenty physical-looking keys. Build every screen of the app from this system. The plate and keys never change; only the island's content, the key lights and the press movement do.

## Content

- **Name.** Pipdeck. A session is a pip; the list is titled "Pips". Never put "Claude" in the product's name. Name the agent by its own product name where it matters ("Claude Code, on key 6").
- **Plain words, sentence case.** "Allowed", "Needs approval", "Follow-up queued". No exclamation marks, no emoji.
- **A row says what it is doing now.** Running: its step, in -ing form, starting with the verb, on one line ("Running tests", "Editing nightly.ts"). Thinking: "Thinking". Waiting: "Asking to <action>". At rest: the state itself, "Idle", "Finished" or "Errored". The session's title or folder shows in its header when opened.
- **Key legends are single lower-case words** ("allow", "deny", "redirect", "send"), two words at most on two lines ("always allow", "run tests"). The one hint is "hold to talk".
- **No hint lines.** Never tell the user how to use the screen or a key ("Tap to hide", "Let go of the key when you finish", "Back to the list in two seconds"). A line under a box only states a fact the screen does not otherwise show: "From its next message."

## Colour

- Paint the plate in `plate-slab` with `plate-chamfer` on every cut edge and `plate-well-floor` round the caps. Put the deck on `plate-page` in documents.
- Action caps are `key-action` with `legend-action`. `key-primary` (Allow) is the only coloured cap; never tint another key.
- Number keys are glass: `key-glass-tint` over `key-glass-face`. Their light is the session's `bot-body-*` colour. The colour says which session; the rhythm says the state (see Key lights), so no state depends on telling hues apart.
- A key that does nothing right now keeps its place and drops its legend to `legend-unlit`.
- The island is `island-ground` (true black) with `island-text` and `island-text-secondary`. The iOS status hues (`badge-green`, `badge-red`, `badge-blue`, `badge-amber`, `badge-neutral`, each with its `-bg` disc) appear only on result cards inside the island.
- `legend-primary` on `key-primary` is about 3.8:1, below 4.5:1 for its 15-point semibold legend. It is the source's pair, kept exact; do not reuse it for body text.

## Type

- One family, Allo (`sans`), a variable font from 100 to 900, everywhere, on the phone and the PC. `mono` only for commands and what the agent wrote: its last message, a finished turn, its tool calls.
- Keys: `key-legend` (15/18, 600, etched: `legend-etch-dark` 1 point above, `legend-etch-light` 1 point below), `key-number` (25, 500), `key-hint` (11/13 at 55%).
- Island: `island-title` for titles, `island-row` for rows, `island-say` for what was said, `island-body` for the agent's message, `island-sub` and `island-foot` in `island-text-secondary`, `island-code` for commands, `island-status` for chips, `island-button` for buttons, `island-mark` for the usage number.

## Corners are derived

Only the outermost corners are values: `display-corner` (62) and `well` (13). Every corner inside them comes from one rule, with d the distance between the edges, counting the outer shape's border:

1. Share the centre: inner = outer - d.
2. Never below half the outer corner.
3. Further away, ease linearly back to the shape's own radius, fully back at d = 2 x outer (starting at 1.25 x outer).

Where a corner's two insets differ, the smaller sets the concentric part and the larger the ease. Outward, a shape round another is inner + border + gap. This gives `screen` 48, the screen's opening in the slab 51, `cap` 10 and `glass-face` 8. On another phone, derive them again from its display corner. Never type a nested radius in.

## Padding is optical

Text's visible edge is its cap height (Allo: 0.74 em), not its line box. So:

- Side padding = vertical padding + (line height - cap height) / 2.
- Vertical padding is `control-pad`, half an M of the control's own text, so a control scales with its text.
- Height = line height + 2 x vertical padding.
- An icon is a square one line-height tall, with the vertical padding on every side (in CSS, a margin-inline of vertical minus side padding).
- A border counts inside the padding. A pill's corner is half its height. A control in its parent's corner takes the corner rule, never rounder than a pill.

Never type a control's height, side padding or icon size; change its text style or `control-pad` and everything follows. On a key, the legend sits `key-pad` (10) from the bottom and 13.45 from the side; a glyph sits in a legend-line-height square at `key-pad`; the light dot is centred where a glyph would be.

## The island

- It is a screen, not a pill. It rests at `island-narrow` on the session list and widens to `island-wide` when there is something to read; the keys slide aside with it, which is the alert. It is always full height: a result replaces the content in place, under the session's header, and the list comes back after about two seconds.
- The list's last page is Settings (Keys opens layout mode, PC opens pairing). The page dots are centred on the island. On the list, the corner marks sit 16 from the top edge and under the centre of the screen's corner, (35 from the right with the 26-point marks), and the dots sit 6 points off the bottom edge, tucked low so the rows have room above them (the user, 2026-12-03).
- Content starts at `content-camera` (44) on the camera side: nothing sits beside the camera.
- The corner marks, the link glyph (a monitor for sessions on this PC) and the usage ring, sit side by side at the end of the first line, both `mark` (26) and `island-mark`. The list's title is `island-title` (17, semibold), the same as a session's title (the user, 2026-12-03: back from a short try at 15 and 20). The glyph's stroke equals the ring number's stem, and the number is centred on its cap height.
- Rows are `row-height` with a `bot` (32) and one line of `island-row`. Sort waiting, working, finished and errored, idle, unassigned. Idle rows use `island-text-secondary` at weight 500; an unassigned row has a dashed ring and "Press <n> to start one". No row numbers: the bot's colour is its key's light.

## Keys

- Each key does one action with a fixed legend, in a fixed place, for ever. No app icons or logos on keys. Wide keys (Deny, Allow, Redirect, Send) carry a small stroke glyph above the word; single-cell keys carry the word only.
- A press moves the cap down 3 points in 30 ms and back in 90 ms, with no overshoot. A key that does nothing jitters the island 3 points toward the camera instead.

## Key lights

The light is rendered under the glass, never painted over the cap: lay the lit plate frame (Assets / Plates, `*-lit`) over the plate and fade each key by its level.

| State | Rhythm |
|---|---|
| Asleep | steady at 0.12 |
| Thinking | breathes 0.25 to 0.85 over 2.6 s |
| Running | shimmers 0.62 to 0.92 over 0.9 s |
| Waiting | blinks on and nearly off every 0.8 s |
| Finished | steady at 0.95 |
| Error | steady at 0.9, double flicker every 2.2 s |

With reduced motion, hold each state at its steady level.

## Bots

Every session is a clay bot (Assets / Bots). The character says which session and never changes; the face says the state. No two running bots share a body colour, or a hair or hat. Draw them at `bot` (32) everywhere.

## Motion

- Move only transforms and opacity, from frames drawn once; no per-frame script.
- The island changes width over 0.52 s, always at full height, and the keys slide with it.
- **Opening a session is one movement:** while the island widens, the other rows and the title fade out by halfway, the chosen row slides up to the top row, and its box slides up from under the bottom edge. Closing plays it backwards, and the island narrows once the list is back.
- Bots pop in over 280 ms with a 1.08 overshoot.
- **Exits finish.** Nothing is removed mid-animation: the screen narrows before the list comes back; a bot pops out (200 ms, to 0.6 and transparent) before its row fades (300 ms), and the rows below close the gap after that. A plain fade is opacity over 0.3 s.

## Iconography

Glyphs are 24-unit stroke drawings with round caps and joins, drawn at a line-height square: a cross (Deny), a check (Allow), a microphone (Redirect), an up arrow (Send), a monitor for the PC link, a folder and a chevron in fields. No filled icons, no emoji, no logos on keys.
